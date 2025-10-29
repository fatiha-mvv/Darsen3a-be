import { Module } from '@nestjs/common';
import { LessonsController } from './lessons.controller';
import { LessonsService } from './lessons.service';
import { SupabaseService } from '../../supabase/supabase.service';

@Module({
  controllers: [LessonsController],
  providers: [LessonsService, SupabaseService],
  exports: [LessonsService], // Si vous voulez utiliser LessonsService dans d'autres modules
})
export class LessonsModule {}