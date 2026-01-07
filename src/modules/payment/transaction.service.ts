import { Injectable, Logger } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { EbookService } from '../ebooks/ebook.service';
import { CoursesService } from '../courses/courses.service';
import { WorkshopsService } from '../workshops/workshops.service';
@Injectable()
export class TransactionService {
   private readonly logger = new Logger(TransactionService.name);
   constructor(private readonly supabaseService: SupabaseService,
   private readonly ebookService: EbookService,
    private readonly coursesService: CoursesService,
    private readonly workshopsService: WorkshopsService,
 ) {}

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

 
  /**
   * Donner accès au contenu acheté et notifier le formateur
   * Cette méthode appelle les services spécifiques qui gèrent l'inscription + notification
   */
  async grantAccessToContent(
    studentId: number,
    contentType: string,
    contentId: number,
  ) {
    try {
      // Récupérer l'id_compte du student
      const { data: student, error: studentError } = await this.supabase
        .from('student')
        .select('id_compte')
        .eq('id_student', studentId)
        .single();

      if (studentError || !student) {
        this.logger.error(`Student not found: ${studentId}`);
        throw new Error('Student not found');
      }

      const idCompte = student.id_compte;

      // Appeler le service approprié selon le type de contenu
      switch (contentType) {
        case 'COURS':
          this.logger.log(
            `Enrolling student ${studentId} in course ${contentId}`,
          );
          await this.coursesService.paidEnrollStudent(contentId, idCompte);
          break;

        case 'ATELIER':
          this.logger.log(
            `Enrolling student ${studentId} in workshop ${contentId}`,
          );
          await this.workshopsService.paidEnrollStudent(contentId, idCompte);
          break;

        case 'EBOOK':
          this.logger.log(
            `Granting ebook ${contentId} access to student ${studentId}`,
          );
          await this.ebookService.downloadPaidEbook(contentId, idCompte);
          break;

        default:
          this.logger.error(`Invalid content type: ${contentType}`);
          throw new Error('Invalid content type');
      }

      this.logger.log(
        `Successfully granted access to ${contentType} ${contentId} for student ${studentId}`,
      );
    } catch (error) {
      this.logger.error(
        `Error granting access to content: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }
}
