import 'dotenv/config';

import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';

import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client.js';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly pool: Pool;

  constructor() {
    const connectionString = (process.env.DIRECT_URL?.replace(/^"|"$/g, '') || process.env.DATABASE_URL?.replace(/^"|"$/g, ''));
    if (!connectionString) {
      throw new Error('Neither DIRECT_URL nor DATABASE_URL is defined in .env');
    }
    console.log('🗄️  Prisma using connection string:', connectionString);

    if (!connectionString) {
      throw new Error('DATABASE_URL is not defined in .env');
    }

    console.log('Using DB connection string:', connectionString);
    const pool = new Pool({
      connectionString,
      max: 10,
      connectionTimeoutMillis: 60000,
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
    console.log('Database connected successfully!');
  }

  async onModuleDestroy() {
    await this.$disconnect();
    await this.pool.end();
  }
}
