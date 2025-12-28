import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { PayPalVerificationService } from './paypal-verification.service'; 


@Injectable()
export class TrainerFinancesService {
 constructor(private readonly supabaseService: SupabaseService,
   private paypalVerificationService: PayPalVerificationService,
 ) {}

  async getFinancialStats(formateurId: number) {
     const supabase = this.supabaseService.getClient();
    // Récupérer toutes les transactions du formateur
    const { data: transactions, error: transError } = await supabase
      .from('transactions')
      .select('montant_formateur, statut_transaction, date_transaction')
      .eq('id_formateur', formateurId)
      .eq('statut_transaction', 'COMPLETED');

    if (transError) throw transError;

    // Récupérer les earnings
    const { data: earnings, error: earnError } = await supabase
      .from('trainer_earnings')
      .select('montant, statut')
      .eq('id_formateur', formateurId);

    if (earnError) throw earnError;

    // Calculer les statistiques
    const totalRevenue = transactions?.reduce(
      (sum, t) => sum + parseFloat(t.montant_formateur || 0),
      0
    ) || 0;

    const pendingEarnings = earnings?.filter(e => e.statut === 'PENDING')
      .reduce((sum, e) => sum + parseFloat(e.montant || 0), 0) || 0;

    const paidEarnings = earnings?.filter(e => e.statut === 'PAID')
      .reduce((sum, e) => sum + parseFloat(e.montant || 0), 0) || 0;

    const totalSales = transactions?.length || 0;

    // Calculer les revenus du mois en cours et du mois dernier
    const now = new Date();
    const firstDayThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const thisMonthRevenue = transactions?.filter(t => {
      const date = new Date(t.date_transaction);
      return date >= firstDayThisMonth;
    }).reduce((sum, t) => sum + parseFloat(t.montant_formateur || 0), 0) || 0;

    const lastMonthRevenue = transactions?.filter(t => {
      const date = new Date(t.date_transaction);
      return date >= firstDayLastMonth && date <= lastDayLastMonth;
    }).reduce((sum, t) => sum + parseFloat(t.montant_formateur || 0), 0) || 0;

    return {
      totalRevenue,
      pendingEarnings,
      paidEarnings,
      totalSales,
      thisMonthRevenue,
      lastMonthRevenue,
    };
  }

  async getRecentTransactions(formateurId: number, limit: number = 5) {
     const supabase = this.supabaseService.getClient();
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        id_transaction,
        transaction_ref,
        content_type,
        montant_formateur,
        date_transaction,
        statut_transaction,
        id_student
      `)
      .eq('id_formateur', formateurId)
      .order('date_transaction', { ascending: false })
      .limit(limit);

    if (error) throw error;

    // Enrichir avec les noms des étudiants
    const enrichedData = await Promise.all(
      data.map(async (t) => {
        let studentName = 'Étudiant inconnu';
        
        try {
          const { data: studentData } = await supabase
            .from('student')
            .select('nom_apprenant, prenom_apprenant')
            .eq('id_student', t.id_student)
            .single();

          if (studentData) {
            studentName = `${studentData.prenom_apprenant} ${studentData.nom_apprenant}`;
          }
        } catch (e) {
          console.error('Error fetching student', e);
        }

        return {
          id: t.id_transaction,
          contentType: t.content_type,
          amount: parseFloat(t.montant_formateur),
          date: t.date_transaction,
          studentName,
          status: t.statut_transaction,
        };
      })
    );

    return enrichedData;
  }

  async getPendingEarnings(formateurId: number) {
     const supabase = this.supabaseService.getClient();
    const { data, error } = await supabase
      .from('trainer_earnings')
      .select(`
        id_earning,
        montant,
        date_created,
        id_transaction
      `)
      .eq('id_formateur', formateurId)
      .eq('statut', 'PENDING')
      .order('date_created', { ascending: false });

    if (error) throw error;

    const total = data.reduce((sum, e) => sum + parseFloat(e.montant), 0);

    // Enrichir avec les détails des transactions
    const enrichedEarnings = await Promise.all(
      data.map(async (earning) => {
        let contentTitle = 'Contenu supprimé';
        let contentType = '';
        let transactionRef = '';
        let dateTransaction = '';
        let studentName = 'Étudiant inconnu';

        try {
          // Récupérer la transaction
          const { data: transData } = await supabase
            .from('transactions')
            .select('transaction_ref, content_type, content_id, date_transaction, id_student')
            .eq('id_transaction', earning.id_transaction)
            .single();

          if (transData) {
            transactionRef = transData.transaction_ref;
            contentType = transData.content_type;
            dateTransaction = transData.date_transaction;

            // Récupérer le nom de l'étudiant
            const { data: studentData } = await supabase
              .from('student')
              .select('nom_apprenant, prenom_apprenant')
              .eq('id_student', transData.id_student)
              .single();

            if (studentData) {
              studentName = `${studentData.prenom_apprenant} ${studentData.nom_apprenant}`;
            }

            // Récupérer le titre du contenu
            let tableName = '';
            let titleField = '';
            let idField = '';

            switch (transData.content_type) {
              case 'COURS':
                tableName = 'cours';
                titleField = 'titre_cours';
                idField = 'id_cours';
                break;
              case 'ATELIER':
                tableName = 'atelier';
                titleField = 'titre_atelier';
                idField = 'id_atelier';
                break;
              case 'EBOOK':
                tableName = 'ebook';
                titleField = 'titre_ebook';
                idField = 'id_ebook';
                break;
            }

            if (tableName) {
              const { data: contentData } = await supabase
                .from(tableName)
                .select(titleField)
                .eq(idField, transData.content_id)
                .single();

              if (contentData) {
                contentTitle = contentData[titleField];
              }
            }
          }
        } catch (e) {
          console.error('Error fetching transaction details', e);
        }

        return {
          id: earning.id_earning,
          transactionRef,
          contentType,
          contentTitle,
          amount: parseFloat(earning.montant),
          date: dateTransaction,
          studentName,
        };
      })
    );

    return {
      total,
      earnings: enrichedEarnings,
    };
  }

  async getPayoutDetails(payoutBatchId: number) {
     const supabase = this.supabaseService.getClient();
    // Récupérer les items du payout batch
    const { data: items, error } = await supabase
      .from('payout_batch_items')
      .select('id_formateur')
      .eq('id_payout_batch', payoutBatchId);

    if (error) throw error;

    const details: any[] = [];

    // Pour chaque formateur dans le batch
    for (const item of items) {
      const { data: earnings } = await supabase
        .from('trainer_earnings')
        .select('id_earning, montant, id_transaction, payout_batch_id')
        .eq('id_formateur', item.id_formateur)
        .eq('statut', 'PAID')
        .not('payout_batch_id', 'is', null);

      if (earnings) {
        // Filtrer les earnings qui correspondent à ce batch
        const batchEarnings = earnings.filter(e => {
          // Vérifier si le payout_batch_id correspond au batch_reference
          return e.payout_batch_id !== null;
        });

        for (const earning of batchEarnings) {
          let contentTitle = 'Contenu supprimé';
          let contentType = '';
          let transactionRef = '';
          let dateTransaction = '';

          try {
            // Récupérer la transaction
            const { data: transData } = await supabase
              .from('transactions')
              .select('transaction_ref, content_type, content_id, date_transaction')
              .eq('id_transaction', earning.id_transaction)
              .single();

            if (transData) {
              transactionRef = transData.transaction_ref;
              contentType = transData.content_type;
              dateTransaction = transData.date_transaction;

              // Récupérer le titre du contenu
              let tableName = '';
              let titleField = '';
              let idField = '';

              switch (transData.content_type) {
                case 'COURS':
                  tableName = 'cours';
                  titleField = 'titre_cours';
                  idField = 'id_cours';
                  break;
                case 'ATELIER':
                  tableName = 'atelier';
                  titleField = 'titre_atelier';
                  idField = 'id_atelier';
                  break;
                case 'EBOOK':
                  tableName = 'ebook';
                  titleField = 'titre_ebook';
                  idField = 'id_ebook';
                  break;
              }

              if (tableName) {
                const { data: contentData } = await supabase
                  .from(tableName)
                  .select(titleField)
                  .eq(idField, transData.content_id)
                  .single();

                if (contentData) {
                  contentTitle = contentData[titleField];
                }
              }
            }
          } catch (e) {
            console.error('Error fetching transaction details', e);
          }

          details.push({
            id: earning.id_earning,
            amount: parseFloat(earning.montant),
            transactionRef,
            contentType,
            contentTitle,
            date: dateTransaction,
          }as any);
        }
      }
    }

    return details;
  }

  async getPayoutAccount(formateurId: number) {
    console.log("on est dans getpayoutaccount");
     const supabase = this.supabaseService.getClient();
    const { data, error } = await supabase
      .from('trainer_payout_accounts')
      .select('*')
      .eq('id_formateur', formateurId)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }
    console.log("data de compte:",data);

    return data || null;
  }

  async createPayoutAccount(
    formateurId: number,
    identifier: string,
    type: string = 'PAYPAL'
  ) {
  
     const supabase = this.supabaseService.getClient();
     
    // Validation
    if (!identifier || identifier.trim() === '') {
      throw new Error('Identifiant requis');
    }

    // Vérifiez si un compte existe déjà pour ce formateur
  const { data: existingAccount, error: checkError } = await supabase
    .from('trainer_payout_accounts')
    .select('id_payout_account')
    .eq('id_formateur', formateurId)
    .single();

  // Erreur autre que "non trouvé"
  if (checkError && checkError.code !== 'PGRST116') {
    throw new Error(`Erreur de vérification: ${checkError.message}`);
  }

  // Si le compte existe déjà pour ce type
  if (existingAccount) {
    throw new Error(`Un compte ${type} existe déjà pour ce formateur`);
  }

    const { data, error } = await supabase
      .from('trainer_payout_accounts')
      .insert({
        id_formateur: formateurId,
        type_payout: type,
        identifier:identifier.trim(),
        is_verified: false,
      })
      .select()
      .single();

    if (error){
      if (error.code === '23505') {
      throw new Error(`Un compte ${type} existe déjà pour ce formateur`);
    }
    throw new Error(`Erreur de création: ${error.message}`);
    }
    return data;
  }

  async updatePayoutAccount(
    formateurId: number,
    identifier: string,
    type: string = 'PAYPAL'
  ) {
     const supabase = this.supabaseService.getClient();
       // Validation
  if (!identifier || identifier.trim() === '') {
    throw new Error('Identifiant requis');
  }
    const { data, error } = await supabase
      .from('trainer_payout_accounts')
      .update({
        identifier,
        type_payout: type,
       is_verified: false,
        date_updated: new Date().toISOString(),
      })
      .eq('id_formateur', formateurId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async verifyPayoutAccount(formateurId: number) {
      const supabase = this.supabaseService.getClient();
  // 1. Vérifier que le compte existe
  const { data: account, error: fetchError } = await supabase
    .from('trainer_payout_accounts')
    .select('*')
    .eq('id_formateur', formateurId)
    .single();

  if (fetchError) {
    throw new Error('Compte payout non trouvé');
  }

  if (!account.identifier) {
    throw new Error('Aucune adresse email/identifiant configuré');
  }

  // 2. Vérifier selon le type de compte
  let verificationResult: { isValid: boolean; message: string };

  switch (account.type_payout.toUpperCase()) {
    case 'PAYPAL':
      verificationResult = await this.paypalVerificationService.verifyEmail(
        account.identifier
      );
      break;

    case 'STRIPE':
      // TODO: Implémenter plus tard
      verificationResult = {
        isValid: false,
        message: 'Vérification Stripe non encore implémentée',
      };
      break;

    case 'BANK_TRANSFER':
      // TODO: Implémenter plus tard
      verificationResult = {
        isValid: false,
        message: 'Vérification bancaire non encore implémentée',
      };
      break;

    default:
      verificationResult = {
        isValid: false,
        message: `Type de compte non supporté: ${account.type_payout}`,
      };
  }

  // 3. Mettre à jour le statut dans la base de données
  if (verificationResult.isValid) {
    const { data: updatedAccount, error: updateError } = await supabase
      .from('trainer_payout_accounts')
      .update({
        is_verified: true,
        date_updated: new Date().toISOString(),
      })
      .eq('id_formateur', formateurId)
      .select()
      .single();

    if (updateError) throw updateError;

    return {
      success: true,
      message: verificationResult.message,
      account: updatedAccount,
    };
  } else {
    return {
      success: false,
      message: verificationResult.message,
      account: account,
    };
  }
}
}

