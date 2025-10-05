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


@Module({
  imports: [AuthModule,CompteModule],
})
export class AppModule {}
