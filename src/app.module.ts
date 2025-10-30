import { Module } from '@nestjs/common';
import { CompteModule } from './modules/compte/compte.module';
import { AuthModule } from './modules/auth/auth.module';
import { SpecialitesModule } from './modules/specialites/specialites.module';
import { HeuresMeetingModule } from './modules/heures_meeting/heures-meeting.module'; // ← Ajout
import { UsersModule } from './modules/users/trainer/trainer.module'; // ← Ajout
import { StudentModule } from './modules/users/student/student.module';
import {WorkshopsModule} from './modules/workshops/workshops.module';
import {EbookModule} from './modules/ebooks/ebook.module';
import {ProfileModule} from './modules/profile/profile/profile.module';
//ajouté pour upload fichier ebook
import * as multer from 'multer';
import { ConfigModule } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { AdminModule } from './modules/admin/admin.module'; // Import AdminModule
import { ConfigModule } from '@nestjs/config';
import {WorkshopsModule} from './modules/workshops/workshops.module'
import { ProfileModule } from './modules/profile/profile.module';
import { LessonsModule } from './modules/Lecons/lessons.module';
import { CoursesModule } from './modules/courses/courses.module';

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
    LessonsModule
    CoursesModule
    
    
  ],
})
export class AppModule {}

