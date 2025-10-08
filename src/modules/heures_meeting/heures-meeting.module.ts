import { Module } from '@nestjs/common';
import { SupabaseModule } from '../../supabase/supabase.module';
import { HeuresMeetingController } from './heures-meeting.controller';

@Module({
  imports: [SupabaseModule],
  controllers: [HeuresMeetingController],
})
export class HeuresMeetingModule {}