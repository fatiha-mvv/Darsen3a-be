import { Injectable, Logger } from '@nestjs/common';
import { PayPalService } from './paypal.service';
import { SupabaseService } from '../../supabase/supabase.service';
@Injectable()
export class PayoutService {
  private readonly logger = new Logger(PayoutService.name);

   constructor(
    private readonly paypalService: PayPalService,
    private readonly supabaseService: SupabaseService,
  ) {}

  private get supabase() {
    return this.supabaseService.getClient();
  }

  async getPendingEarningsByFormateur() {
    const { data, error } = await this.supabase
      .from('trainer_pending_earnings')
      .select('*')
      .gt('total_pending', 0);

    if (error) throw error;
    return data;
  }

  async getPayoutAccountByFormateur(formateurId: number) {
    const { data, error } = await this.supabase
      .from('trainer_payout_accounts')
      .select('*')
      .eq('id_formateur', formateurId)
      .single();

    if (error) return null;
    return data;
  }

  async processPayout(formateurIds?: number[]) {
    try {
      // 1. Récupérer tous les formateurs avec des gains en attente
      let pendingEarnings = await this.getPendingEarningsByFormateur();

      // Filtrer si des IDs spécifiques sont fournis
      if (formateurIds && formateurIds.length > 0) {
        pendingEarnings = pendingEarnings.filter(e => 
          formateurIds.includes(e.id_formateur)
        );
      }

      if (pendingEarnings.length === 0) {
        this.logger.log('No pending earnings to process');
        return { success: true, message: 'No pending earnings' };
      }

      // 2. Créer le batch de payout
      const batchRef = `BATCH-${Date.now()}`;
      const totalAmount = pendingEarnings.reduce((sum, e) => sum + parseFloat(e.total_pending), 0);

      const { data: batch, error: batchError } = await this.supabase
        .from('payout_batches')
        .insert({
          batch_reference: batchRef,
          statut: 'PROCESSING',
          total_amount: totalAmount,
          nombre_formateurs: pendingEarnings.length,
        })
        .select()
        .single();

      if (batchError) throw batchError;

      // 3. Préparer les items PayPal
      // const payoutItems = [];
      // const batchItems = [];
      // 3. Préparer les items PayPal
      interface PayoutItem {
        email: string;
        amount: number;
        note: string;
      }

      interface BatchItem {
        id_payout_batch: number;
        id_formateur: number;
        montant: number;
        statut: string;
      }

      const payoutItems: PayoutItem[] = [];
      const batchItems: BatchItem[] = [];


      for (const earning of pendingEarnings) {
        const payoutAccount = await this.getPayoutAccountByFormateur(earning.id_formateur);

        if (!payoutAccount || !payoutAccount.identifier) {
          this.logger.warn(`No payout account for formateur ${earning.id_formateur}`);
          continue;
        }

        payoutItems.push({
          email: payoutAccount.identifier,
          amount: parseFloat(earning.total_pending),
          note: `Paiement de vos gains - Artisan Platform`,
        });

        batchItems.push({
          id_payout_batch: batch.id_payout_batch,
          id_formateur: earning.id_formateur,
          montant: parseFloat(earning.total_pending),
          statut: 'PENDING',
        });
      }

      if (payoutItems.length === 0) {
        throw new Error('No valid payout accounts found');
      }

      // 4. Créer les items dans la DB
      const { error: itemsError } = await this.supabase
        .from('payout_batch_items')
        .insert(batchItems);

      if (itemsError) throw itemsError;

      // 5. Exécuter le payout sur PayPal
      const paypalResponse = await this.paypalService.createPayout(payoutItems);

      // 6. Mettre à jour le batch avec l'info PayPal
      await this.supabase
        .from('payout_batches')
        .update({
          statut: 'COMPLETED',
          date_processed: new Date().toISOString(),
          metadata: {
            paypal_batch_id: paypalResponse.batch_header.payout_batch_id,
            paypal_status: paypalResponse.batch_header.batch_status,
          },
        })
        .eq('id_payout_batch', batch.id_payout_batch);

      // 7. Marquer les earnings comme payés
      const { data: earnings } = await this.supabase
        .from('trainer_earnings')
        .select('id_earning')
        .in('id_formateur', pendingEarnings.map(e => e.id_formateur))
        .eq('statut', 'PENDING');

      if (earnings && earnings.length > 0) {
        await this.supabase
          .from('trainer_earnings')
          .update({
            statut: 'PAID',
            date_paid: new Date().toISOString(),
            payout_batch_id: batchRef,
          })
          .in('id_earning', earnings.map(e => e.id_earning));
      }

      this.logger.log(`Payout processed successfully: ${batchRef}`);

      return {
        success: true,
        batchId: batch.id_payout_batch,
        batchRef,
        totalAmount,
        nombreFormateurs: pendingEarnings.length,
        paypalBatchId: paypalResponse.batch_header.payout_batch_id,
      };
    } catch (error) {
      this.logger.error('Error processing payout', error);
      throw error;
    }
  }

  async getPayoutHistory(formateurId?: number) {
    let query = this.supabase
      .from('payout_batch_items')
      .select(`
        *,
        payout_batches(*),
        formateur:id_formateur(nom_formateur, prenom_formateur)
      `)
      .order('date_created', { ascending: false });

    if (formateurId) {
      query = query.eq('id_formateur', formateurId);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data;
  }
}