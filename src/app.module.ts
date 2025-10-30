import { Module } from '@nestjs/common';
import { CompteModule } from './modules/compte/compte.module';
import { AuthModule } from './modules/auth/auth.module';
import { SpecialitesModule } from './modules/specialites/specialites.module';
import { HeuresMeetingModule } from './modules/heures_meeting/heures-meeting.module'; // ← Ajout
import { UsersModule } from './modules/users/trainer/trainer.module'; // ← Ajout
import { StudentModule } from './modules/users/student/student.module';
import { AdminModule } from './modules/admin/admin.module'; // Import AdminModule
import { ConfigModule } from '@nestjs/config';
import {WorkshopsModule} from './modules/workshops/workshops.module'
import { ProfileModule } from './modules/profile/profile.module';
import { LessonsModule } from './modules/Lecons/lessons.module';
import { CoursesModule } from './modules/courses/courses.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // permet d’utiliser process.env partout
    }),
    AuthModule,
    CompteModule,
    SpecialitesModule,
    HeuresMeetingModule,
    UsersModule,
    StudentModule,
    AdminModule,
    WorkshopsModule,
    ProfileModule,
    LessonsModule
    CoursesModule
    
    
  ],
})
export class AppModule {}

