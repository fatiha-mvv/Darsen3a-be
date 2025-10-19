// import { Module } from '@nestjs/common';
// import { AppController } from './app.controller';
// import { AppService } from './app.service';

// @Module({
//   imports: [],
//   controllers: [AppController],
//   providers: [AppService],
// })
// export class AppModule {}



// // src/app.module.ts
// import { Module } from '@nestjs/common';
// import { ConfigModule } from '@nestjs/config';
// import { AppController } from './app.controller';
// import { AppService } from './app.service';
// import { ArchiveModule } from './modules/archive/archive.module';
// import { SupabaseModule } from './supabase/supabase.module';


// @Module({
//   imports: [
//     ConfigModule.forRoot({ isGlobal: true }), // .env dispo partout
//     SupabaseModule,
//     ArchiveModule,
//   ],
//   controllers: [AppController],
//   providers: [AppService],
// })
// export class AppModule {}


import { Module } from '@nestjs/common';
import { CompteModule } from './modules/compte/compte.module';
import { AuthModule } from './modules/auth/auth.module';
import { SpecialitesModule } from './modules/specialites/specialites.module';
import { HeuresMeetingModule } from './modules/heures_meeting/heures-meeting.module'; // ← Ajout
import { UsersModule } from './modules/users/trainer/trainer.module'; // ← Ajout
import { StudentModule } from './modules/users/student/student.module';
import {WorkshopsModule} from './modules/workshops/workshops.module'
@Module({
  imports: [
    AuthModule,
    CompteModule,
    SpecialitesModule,
    HeuresMeetingModule,
    UsersModule,  // ← Ajout
    StudentModule,
    WorkshopsModule
  ],
})
export class AppModule {}
