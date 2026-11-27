import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

import { PrismaModule } from './prisma/prisma.module.js';
import { GenresModule } from './genres/genres.module.js';
import { BooksModule } from './books/books.module.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PrismaModule,
    GenresModule,
    BooksModule,
    AuthModule,
  ],
})
export class AppModule {}
