// src/courses/courses.module.ts
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';
import { SupabaseService } from '../../supabase/supabase.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CourseDisplayController } from './course-display.controller'; // ← AJOUTER
import { CourseDisplayService } from './course-display.service'; // ← AJOUTER
import { NotificationModule } from '../notifications/notification.module';
import { NotificationService } from '../notifications/notification.service';

@Module({
  imports: [
     NotificationModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'secretKey',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [CoursesController,CourseDisplayController],
  providers: [
    CoursesService, 
    SupabaseService,
    JwtAuthGuard,
    CourseDisplayService,
    NotificationService
  ],
  exports: [CoursesService],
})
export class CoursesModule {}