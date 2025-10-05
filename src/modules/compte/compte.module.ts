import { Module } from '@nestjs/common';
import { CompteController } from './compte.controller';
import { CompteService } from './compte.service';
import { SupabaseService } from '../../supabase/supabase.service';

@Module({
  controllers: [CompteController],
  providers: [CompteService, SupabaseService],
})
export class CompteModule {}
