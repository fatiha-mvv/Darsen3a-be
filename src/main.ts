// import * as dotenv from 'dotenv';
// import { NestFactory } from '@nestjs/core';
// import { AppModule } from './app.module';
// import { ValidationPipe } from '@nestjs/common';
// import * as bodyParser from 'body-parser';

// async function bootstrap() {
//   dotenv.config(); // charge ton .env ici

//   const app = await NestFactory.create(AppModule);
  
//   // CORS
//   app.enableCors({
//    //origin: process.env.FRONTEND_URL || 'http://localhost:3000',
//     origin: '*', // Permet tous les domaines (pour dev uniquement)
//     methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    
//     credentials: true,
//   });

//   // Augmenter les limites pour les uploads
//   app.use(bodyParser.json({ limit: '50mb' }));
//   app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

//   // Validation globale
//   app.useGlobalPipes(new ValidationPipe({
//     whitelist: true,
//     transform: true,
//   }));

//   const port = process.env.PORT || 4000;
//   await app.listen(port);
//   console.log(`Application is running on: http://localhost:${port}`);
// }
// bootstrap();

import * as dotenv from 'dotenv';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as bodyParser from 'body-parser';
import * as dotenv from 'dotenv';

async function bootstrap() {
  dotenv.config();

  const app = await NestFactory.create(AppModule);
  
  // ✅ CORS CORRIGÉ - Origine spécifique avec credentials
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      process.env.FRONTEND_URL,
    ].filter(Boolean), // Enlève les valeurs undefined
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    exposedHeaders: ['Authorization'],
  });

  // Augmenter les limites pour les uploads
  app.use(bodyParser.json({ limit: '50mb' }));
  app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

  // Validation globale
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
  }));

  const port = process.env.PORT || 4000;
  await app.listen(port);
  console.log(`🚀 Application running on: http://localhost:${port}`);
  console.log(`✅ CORS enabled for: http://localhost:3000`);
}
bootstrap();
