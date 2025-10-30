// trainer-requests/trainer-requests.module.ts
import { Module } from '@nestjs/common';
import { TrainerRequestsController } from './trainer-requests.controller';
import { TrainerRequestsService } from './trainer-requests.service';
import { SupabaseService } from '../../../supabase/supabase.service';


@Module({
  imports: [], // Plus besoin de JwtModule ici
  controllers: [TrainerRequestsController],
  providers: [TrainerRequestsService, SupabaseService],
  exports: [TrainerRequestsService],
})
export class TrainerRequestsModule {}