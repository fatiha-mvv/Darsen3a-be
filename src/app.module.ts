import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CompteModule } from './modules/compte/compte.module';
import { AuthModule } from './modules/auth/auth.module';
import { SpecialitesModule } from './modules/specialites/specialites.module';
import { HeuresMeetingModule } from './modules/heures_meeting/heures-meeting.module'; // ← Ajout
import { UsersModule } from './modules/users/trainer/trainer.module'; // ← Ajout
import { StudentModule } from './modules/users/student/student.module';

import {EbookModule} from './modules/ebooks/ebook.module';

//ajouté pour upload fichier ebook
import * as multer from 'multer';
import { MulterModule } from '@nestjs/platform-express';
import { AdminModule } from './modules/admin/admin.module'; // Import AdminModule
import { LessonsModule } from './modules/Lecons/lessons.module';
import { CoursesModule } from './modules/courses/courses.module';
import { TrainingModule } from './modules/Training/training.module';
import { ProfileModule } from './modules/profile/profile.module';
import { WorkshopsModule } from './modules/workshops/workshops.module';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MulterModule.register({
      storage: multer.memoryStorage(),
      limits: {
        fileSize: 52428800, // 50MB
      },
    }),

    AuthModule,
    CompteModule,
    SpecialitesModule,
    HeuresMeetingModule,
    UsersModule,  // ← Ajout
    StudentModule,
    WorkshopsModule,
    EbookModule,
    ProfileModule,
    AdminModule,
    LessonsModule,
    CoursesModule,
    TrainingModule,

    CoursesModule,
    
    
  ],
})
export class AppModule {}

