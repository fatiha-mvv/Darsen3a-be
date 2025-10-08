import { Module } from '@nestjs/common';
import { SupabaseModule } from '../../supabase/supabase.module';
import { SpecialitesController } from './specialites.controller';

@Module({
  imports: [SupabaseModule], // Importe SupabaseService
  controllers: [SpecialitesController],
})
export class SpecialitesModule {}