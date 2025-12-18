import { Module } from '@nestjs/common';
import { StudentProfileController } from './student-profile.controller';
import { SupabaseModule } from '../../supabase/supabase.module';

@Module({
  imports: [SupabaseModule],
  controllers: [StudentProfileController],
})
export class StudentProfileModule {}