import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';

import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Validate incoming request data
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // Enable frontend communication
  app.enableCors();

  await app.listen(process.env.PORT ?? 3000);

  console.log(`Application running on: http://localhost:3000`);
}

await bootstrap();