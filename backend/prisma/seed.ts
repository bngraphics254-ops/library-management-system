
import 'dotenv/config';

import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not defined in .env');
}

const pool = new Pool({
  connectionString,
  max: 1,
  connectionTimeoutMillis: 30000,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting database seeding...');

  // 1. Create at least four genres
  const genres = [
    {
      name: 'Fiction',
      description: 'Imaginary stories and narratives',
    },
    {
      name: 'Science',
      description: 'Scientific knowledge and discoveries',
    },
    {
      name: 'Technology',
      description: 'Computers, programming and technology',
    },
    {
      name: 'History',
      description: 'Historical events and civilizations',
    },
  ];

  // Create genres or update existing ones
  const createdGenres = await Promise.all(
    genres.map((genre) =>
      prisma.genre.upsert({
        where: { name: genre.name },
        update: { description: genre.description },
        create: genre,
      }),
    ),
  );

  const genreMap = Object.fromEntries(
    createdGenres.map((genre) => [genre.name, genre.id]),
  );

  console.log(`${createdGenres.length} genres created or verified.`);

  // 2. Create at least 15 books distributed across the genres
  const books = [
    // Fiction
    {
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      isbn: '9780743273565',
      genreId: genreMap.Fiction,
    },
    {
      title: 'Things Fall Apart',
      author: 'Chinua Achebe',
      isbn: '9780385474542',
      genreId: genreMap.Fiction,
    },
    {
      title: 'Animal Farm',
      author: 'George Orwell',
      isbn: '9780451526342',
      genreId: genreMap.Fiction,
    },
    {
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      isbn: '9780547928227',
      genreId: genreMap.Fiction,
    },
    {
      title: 'Pride and Prejudice',
      author: 'Jane Austen',
      isbn: '9780141439518',
      genreId: genreMap.Fiction,
    },

    // Science
    {
      title: 'A Brief History of Time',
      author: 'Stephen Hawking',
      isbn: '9780553380163',
      genreId: genreMap.Science,
    },
    {
      title: 'The Selfish Gene',
      author: 'Richard Dawkins',
      isbn: '9780198788607',
      genreId: genreMap.Science,
    },
    {
      title: 'Cosmos',
      author: 'Carl Sagan',
      isbn: '9780345539434',
      genreId: genreMap.Science,
    },
    {
      title: 'The Origin of Species',
      author: 'Charles Darwin',
      isbn: '9781509827695',
      genreId: genreMap.Science,
    },
    {
      title: 'A Short History of Nearly Everything',
      author: 'Bill Bryson',
      isbn: '9780767908184',
      genreId: genreMap.Science,
    },

    // Technology
    {
      title: 'Clean Code',
      author: 'Robert C. Martin',
      isbn: '9780132350884',
      genreId: genreMap.Technology,
    },
    {
      title: 'The Pragmatic Programmer',
      author: 'Andrew Hunt',
      isbn: '9780135957059',
      genreId: genreMap.Technology,
    },
    {
      title: 'Introduction to Algorithms',
      author: 'Thomas H. Cormen',
      isbn: '9780262046305',
      genreId: genreMap.Technology,
    },
    {
      title: 'The Art of Computer Programming',
      author: 'Donald Knuth',
      isbn: '9780201896831',
      genreId: genreMap.Technology,
    },

    // History
    {
      title: 'The Diary of a Young Girl',
      author: 'Anne Frank',
      isbn: '9780553296983',
      genreId: genreMap.History,
    },
    {
      title: 'Guns, Germs, and Steel',
      author: 'Jared Diamond',
      isbn: '9780393354324',
      genreId: genreMap.History,
    },
    {
      title: 'Long Walk to Freedom',
      author: 'Nelson Mandela',
      isbn: '9780316548182',
      genreId: genreMap.History,
    },
    {
      title: 'The History of the Ancient World',
      author: 'Susan Wise Bauer',
      isbn: '9780393059748',
      genreId: genreMap.History,
    },
  ];

  // Insert books without duplicating existing ISBNs
  const result = await prisma.book.createMany({
    data: books,
    skipDuplicates: true,
  });

  console.log(`${result.count} new books inserted.`);
  console.log('Database seeding completed successfully!');
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
