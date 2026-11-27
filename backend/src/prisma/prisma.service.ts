import 'dotenv/config';

import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';

import { Pool } from 'pg';
import { Cron } from '@nestjs/schedule';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client.js';


@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly pool: Pool;

  constructor() {
    const connectionString =
      process.env.DATABASE_URL?.replace(/^"|"$/g, '') ||
      process.env.DIRECT_URL?.replace(/^"|"$/g, '');
    if (!connectionString) {
      throw new Error('Neither DATABASE_URL nor DIRECT_URL is defined in .env');
    }

    const pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: true }, // Neon requires SSL verification
      max: 5,
      // Keep clients alive across the once-per-minute database keep-alive query.
      idleTimeoutMillis: 120000,
      connectionTimeoutMillis: 30000,
      keepAlive: true,
    });

    const adapter = new PrismaPg(pool);

    super({
      adapter,
    });

    this.pool = pool;
  }

  async onModuleInit() {
    await this.$connect();

    const maxAttempts = 5;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        await this.$queryRaw`SELECT 1`;
        console.log('Database connected successfully!');
        return;
      } catch (error) {
        if (attempt === maxAttempts) {
          throw error;
        }

        const delayMs = Math.min(1000 * 2 ** (attempt - 1), 8000);
        console.warn(
          `Database readiness check failed (attempt ${attempt}/${maxAttempts}); retrying in ${delayMs}ms.`,
        );
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    await this.pool.end();
  }

  @Cron('*/1 * * * *')
  async keepAlive() {
    try {
      await this.$queryRaw`SELECT 1`;
    } catch (error) {
      console.error('❗ Keep-alive failed', error);
    }
  }
}
