import { Module } from '@nestjs/common';
import { TrainingService } from './training.service';
import { TrainingController } from './training.controller';
import { SupabaseModule } from '../../supabase/supabase.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Atelier } from '../../entities/atelier.entity';

@Module({
  imports: [SupabaseModule],
  controllers: [TrainingController],
  providers: [TrainingService],
})
export class TrainingModule {}
