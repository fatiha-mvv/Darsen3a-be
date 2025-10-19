import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';

async function bootstrap() {
  dotenv.config(); // charge ton .env ici

  const app = await NestFactory.create(AppModule);

  // Autoriser les requêtes du front (Next.js sur localhost:3000)
  app.enableCors({
    origin: 'http://localhost:3000', // front
    credentials: true, // si tu utilises cookies
  });

  await app.listen(4000);
}
bootstrap();
