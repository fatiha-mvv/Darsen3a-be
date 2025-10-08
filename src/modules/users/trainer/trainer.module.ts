import { Module } from '@nestjs/common';
import { UsersController } from './trainer.controller';
import { TrainerService } from './trainer.service';
import { SupabaseModule } from '../../../supabase/supabase.module';

@Module({
  imports: [SupabaseModule],
  controllers: [UsersController],
  providers: [TrainerService],
})
export class UsersModule {}