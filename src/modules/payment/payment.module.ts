import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PaymentController } from '../payment/payment.controller';
import { PaymentService } from '../payment/payment.service';
import { PayPalService } from '../payment/paypal.service';
import { TransactionService } from '../payment/transaction.service';
import { PayoutService } from '../payment/payout.service';
import { SupabaseModule } from '../../supabase/supabase.module';
import {EbookModule} from '../ebooks/ebook.module';
import { CoursesModule } from '../courses/courses.module';
import { WorkshopsModule } from '../workshops/workshops.module';



@Module({
  imports: [ConfigModule,SupabaseModule,EbookModule,CoursesModule,WorkshopsModule],
  controllers: [PaymentController],
  providers: [
    PaymentService,
    PayPalService,
    TransactionService,
    PayoutService,
  ],
  exports: [PaymentService],
})
export class PaymentModule {}