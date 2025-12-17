import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
@Injectable()
export class TransactionService {
 constructor(private readonly supabaseService: SupabaseService) {}

  private get supabase() {
    return this.supabaseService.getClient();
  }

  async createTransaction(data: {
    transactionRef: string;
    studentId: number;
    formateurId: number;
    contentType: string;
    contentId: number;
    montantTotal: number;
    commissionPlateforme: number;
    montantFormateur: number;
    metadata?: any;
  }) {
    const { data: transaction, error } = await this.supabase
      .from('transactions')
      .insert({
        transaction_ref: data.transactionRef,
        id_student: data.studentId,
        id_formateur: data.formateurId,
        content_type: data.contentType,
        content_id: data.contentId,
        montant_total: data.montantTotal,
        commission_plateforme: data.commissionPlateforme,
        montant_formateur: data.montantFormateur,
        statut_transaction: 'PENDING',
        metadata: data.metadata,
      })
      .select()
      .single();

    if (error) throw error;
    return transaction;
  }

  async updateTransactionStatus(transactionRef: string, status: string) {
    const { data, error } = await this.supabase
      .from('transactions')
      .update({ statut_transaction: status })
      .eq('transaction_ref', transactionRef)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async createEarning(transactionId: number, formateurId: number, montant: number) {
    const { data, error } = await this.supabase
      .from('trainer_earnings')
      .insert({
        id_formateur: formateurId,
        id_transaction: transactionId,
        montant: montant,
        statut: 'PENDING',
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getTransaction(transactionRef: string) {
    const { data, error } = await this.supabase
      .from('transactions')
      .select('*')
      .eq('transaction_ref', transactionRef)
      .single();

    if (error) throw error;
    return data;
  }

  async grantAccessToContent(studentId: number, contentType: string, contentId: number) {
    let table: string;
    let data: any = { date_inscription_cours: new Date().toISOString().split('T')[0] };

    switch (contentType) {
      case 'COURS':
        table = 'student_cours';
        data = {
          id_student: studentId,
          id_cours: contentId,
          ...data,
          statut_cours: 'active',
        };
        break;
      case 'ATELIER':
        table = 'student_atelier';
        data = {
          id_student: studentId,
          id_atelier: contentId,
          date_student_atelier: new Date().toISOString().split('T')[0],
        };
        break;
      case 'EBOOK':
        table = 'student_ebook';
        data = {
          id_student: studentId,
          id_ebook: contentId,
        };
        break;
      default:
        throw new Error('Invalid content type');
    }

    const { error } = await this.supabase.from(table).insert(data);
    if (error) throw error;
  }
}
