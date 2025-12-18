import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CompteModule } from './modules/compte/compte.module';
import { AuthModule } from './modules/auth/auth.module';
import { SpecialitesModule } from './modules/specialites/specialites.module';
import { HeuresMeetingModule } from './modules/heures_meeting/heures-meeting.module'; 
import { UsersModule } from './modules/users/trainer/trainer.module'; 
import { StudentModule } from './modules/users/student/student.module';
import {EbookModule} from './modules/ebooks/ebook.module';
import * as multer from 'multer';
import { MulterModule } from '@nestjs/platform-express';
import { AdminModule } from './modules/admin/admin.module';
import { LessonsModule } from './modules/Lecons/lessons.module';
import { CoursesModule } from './modules/courses/courses.module';
import { TrainingModule } from './modules/Training/training.module';
import { ConfigModule } from '@nestjs/config';
import { WorkshopsModule } from './modules/workshops/workshops.module';
<<<<<<< HEAD
import { ProfileModule } from './modules/profile/profile.module';
=======
import {StudentProfileModule} from './modules/profile-student/student-profile.module';
>>>>>>> 4e58de0 (add profile student back and front)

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
    UsersModule, 
    StudentModule,
    WorkshopsModule,
    EbookModule,
    ProfileModule,
    AdminModule,
    LessonsModule,
    CoursesModule,
    TrainingModule,

    CoursesModule,
    StudentProfileModule,
    
  ],
})
export class AppModule {}

