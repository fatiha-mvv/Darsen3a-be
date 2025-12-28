
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TrainerFinancesController } from './finances.controller';
import { TrainerFinancesService } from './finances.service';
import { SupabaseModule } from 'src/supabase/supabase.module';
import { PayPalVerificationService } from './paypal-verification.service';
@Module({
  imports: [ConfigModule,SupabaseModule],
  controllers: [TrainerFinancesController],
  providers: [TrainerFinancesService,PayPalVerificationService],
})
export class TrainerFinancesModule {}