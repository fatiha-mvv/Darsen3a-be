import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PayPalService } from './paypal.service';
import { TransactionService } from './transaction.service';
import { CreatePaymentDto } from './dto/create-payment.dto';


@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);
  private readonly commissionRate: number;

  constructor(
    private paypalService: PayPalService,
    private transactionService: TransactionService,
    private configService: ConfigService,
  ) {
    this.commissionRate = parseFloat(
      this.configService.get('PLATFORM_COMMISSION_RATE', '0.15'),
    );
  }

  async initiatePayment(createPaymentDto: CreatePaymentDto) {
    const { amount, contentType, contentId, studentId, formateurId } = createPaymentDto;

    
    // Calculer la commission et le montant formateur
    const commissionPlateforme = amount * this.commissionRate;
    const montantFormateur = amount - commissionPlateforme;

    // Créer une description pour PayPal
    let description = '';
    switch (contentType) {
      case 'COURS':
        description = `Cours #${contentId}`;
        break;
      case 'ATELIER':
        description = `Atelier #${contentId}`;
        break;
      case 'EBOOK':
        description = `E-book #${contentId}`;
        break;
    }

    try {
      // Créer l'ordre PayPal
      const order = await this.paypalService.createOrder(
        amount,
        'USD',
        description,
      );

      // Créer la transaction dans la DB (statut PENDING)
      await this.transactionService.createTransaction({
        transactionRef: order.id,
        studentId,
        formateurId,
        contentType,
        contentId,
        montantTotal: amount,
        commissionPlateforme,
        montantFormateur,
        metadata: {
          paypal_order_id: order.id,
          description,
        },
      });

      // Retourner l'URL d'approbation PayPal
      const approvalUrl = order.links.find(link => link.rel === 'approve')?.href;

      this.logger.log(`Payment initiated for student ${studentId}, order ${order.id}`);

      return {
        orderId: order.id,
        approvalUrl,
        amount,
        commissionPlateforme,
        montantFormateur,
      };
    } catch (error) {
      this.logger.error('Error initiating payment', error);
      throw new BadRequestException('Failed to initiate payment');
    }
  }

  async capturePayment(orderId: string) {
    try {
      // Capturer le paiement sur PayPal
      const captureResult = await this.paypalService.captureOrder(orderId);

      // Vérifier le statut
      if (captureResult.status !== 'COMPLETED') {
        throw new BadRequestException('Payment not completed');
      }

      // Récupérer la transaction
      const transaction = await this.transactionService.getTransaction(orderId);

      if (!transaction) {
        throw new BadRequestException('Transaction not found');
      }

      // Mettre à jour le statut de la transaction
      await this.transactionService.updateTransactionStatus(orderId, 'COMPLETED');

      // Créer l'earning pour le formateur
      await this.transactionService.createEarning(
        transaction.id_transaction,
        transaction.id_formateur,
        transaction.montant_formateur,
      );

      // Donner accès au contenu
      await this.transactionService.grantAccessToContent(
        transaction.id_student,
        transaction.content_type,
        transaction.content_id,
      );

      this.logger.log(`Payment captured successfully: ${orderId}`);

      return {
        success: true,
        transactionId: transaction.id_transaction,
        amount: transaction.montant_total,
        contentType: transaction.content_type,
        contentId: transaction.content_id,
      };
    } catch (error) {
      this.logger.error('Error capturing payment', error);
      
      // En cas d'erreur, marquer la transaction comme échouée
      await this.transactionService.updateTransactionStatus(orderId, 'FAILED');
      
      throw new BadRequestException('Failed to capture payment');
    }
  }

  async cancelPayment(orderId: string) {
    try {
      await this.transactionService.updateTransactionStatus(orderId, 'CANCELLED');
      
      this.logger.log(`Payment cancelled: ${orderId}`);
      
      return {
        success: true,
        message: 'Payment cancelled',
      };
    } catch (error) {
      this.logger.error('Error cancelling payment', error);
      throw new BadRequestException('Failed to cancel payment');
    }
  }
}



