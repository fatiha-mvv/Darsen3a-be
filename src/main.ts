import * as dotenv from 'dotenv';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as bodyParser from 'body-parser';
import * as dotenv from 'dotenv';

async function bootstrap() {
  dotenv.config(); // charge ton .env ici

  const app = await NestFactory.create(AppModule);
  
  // CORS
  app.enableCors({
   //origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    origin: '*', // Permet tous les domaines (pour dev uniquement)
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    
    credentials: true,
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
  console.log(`Application is running on: http://localhost:${port}`);
}
bootstrap();