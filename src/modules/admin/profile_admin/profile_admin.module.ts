// src/modules/admin/profile_admin/profile_admin.module.ts
import { Module } from '@nestjs/common';
import { ProfileAdminService } from './profile_admin.service';
import { ProfileAdminController } from './profile_admin.controller';
import { SupabaseService } from '../../../supabase/supabase.service';

@Module({
  imports: [],
  controllers: [ProfileAdminController],
  providers: [ProfileAdminService,SupabaseService],
  exports: [ProfileAdminService],
})
export class ProfileAdminModule {}