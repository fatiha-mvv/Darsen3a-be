import { Module } from '@nestjs/common';
import { UserManagementController } from './user_management.controller';
import { UserManagementService } from './user_management.service';
import { SupabaseService } from '../../../supabase/supabase.service';


@Module({
  imports: [], // Plus besoin de JwtModule ici
  controllers: [UserManagementController],
  providers: [UserManagementService, SupabaseService],
  exports: [UserManagementService],
})
export class UserManagementModule {}