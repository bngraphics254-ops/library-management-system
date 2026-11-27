import 'dotenv/config';

import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from './generated/prisma/client.js';

async function main() {
  const connectionString = (
    process.env.DIRECT_URL?.replace(/^"|"$/g, '') ||
    process.env.DATABASE_URL?.replace(/^"|"$/g, '')
  );

  if (!connectionString) {
    throw new Error('Neither DIRECT_URL nor DATABASE_URL is defined in .env');
  }

  const pool = new Pool({
    connectionString,
    max: 10,
    connectionTimeoutMillis: 60000,
    keepAlive: true,
  });

  const prisma = new PrismaClient({
    adapter: new PrismaPg(pool),
  });

  const genres = await prisma.genre.findMany();
  console.log('Genres in DB:', genres);

  await prisma.$disconnect();
  await pool.end();
}

main().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
