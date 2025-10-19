import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { WorkshopsController } from './workshops.controller';
import { WorkshopsService } from './workshops.service';
import { SupabaseService } from '../../supabase/supabase.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard'; // ✅ Importer le guard

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'secretKey',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [WorkshopsController],
  providers: [
    WorkshopsService, 
    SupabaseService,
    JwtAuthGuard  // ✅ AJOUTER ICI
  ],
  exports: [WorkshopsService],
})
export class WorkshopsModule {}