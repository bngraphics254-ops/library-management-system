import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  private handlePrismaError(error: any, message: string) {
    if (error?.code === 'P2025') {
      throw new NotFoundException(message);
    }

    if (error?.code === 'P2002') {
      throw new ConflictException(message);
    }

    throw error;
  }

  // CREATE BOOK
  async create(createBookDto: CreateBookDto) {
    const { genreId, isbn, publishedAt, ...bookData } = createBookDto;

    // Check whether the genre exists
    const genre = await this.prisma.genre.findUnique({
      where: { id: genreId },
    });

    if (!genre) {
      throw new NotFoundException(
        `Genre with ID ${genreId} not found`,
      );
    }

    // Check whether the ISBN already exists
    const existingBook = await this.prisma.book.findUnique({
      where: { isbn },
    });

    if (existingBook) {
      throw new ConflictException('A book with this ISBN already exists');
    }

    try {
      return await this.prisma.book.create({
        data: {
          ...bookData,
          isbn,
          genreId,
          ...(publishedAt
            ? { publishedAt: new Date(publishedAt) }
            : {}),
        },
        include: {
          genre: true,
        },
      });
    } catch (error) {
      this.handlePrismaError(error, 'Book could not be created');
    }
  }

  // GET ALL BOOKS WITH SEARCH, FILTERING AND PAGINATION
  async findAll(query: {
    genreId?: number;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 10));

    const skip = (page - 1) * limit;

    const where = {
      ...(query.genreId ? { genreId: query.genreId } : {}),
      ...(query.search
        ? {
            OR: [
              {
                title: {
                  contains: query.search,
                  mode: 'insensitive' as const,
                },
              },
              {
                author: {
                  contains: query.search,
                  mode: 'insensitive' as const,
                },
              },
            ],
          }
        : {}),
    };

    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        skip,
        take: limit,
        include: {
          genre: true,
        },
        orderBy: {
          title: 'asc',
        },
      }),

      this.prisma.book.count({ where }),
    ]);

    return {
      data: books,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // GET ONE BOOK
  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        genre: true,
      },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }

    return book;
  }

  // UPDATE BOOK
  async update(id: number, updateBookDto: UpdateBookDto) {
    await this.findOne(id);

    const { genreId, isbn, publishedAt, ...bookData } = updateBookDto;

    // Check genre if a new genre ID was provided
    if (genreId !== undefined) {
      const genre = await this.prisma.genre.findUnique({
        where: { id: genreId },
      });

      if (!genre) {
        throw new NotFoundException(
          `Genre with ID ${genreId} not found`,
        );
      }
    }

    // Check ISBN uniqueness
    if (isbn !== undefined) {
      const existingBook = await this.prisma.book.findUnique({
        where: { isbn },
      });

      if (existingBook && existingBook.id !== id) {
        throw new ConflictException(
          'A book with this ISBN already exists',
        );
      }
    }

    try {
      return await this.prisma.book.update({
        where: { id },
        data: {
          ...bookData,
          ...(isbn !== undefined ? { isbn } : {}),
          ...(genreId !== undefined ? { genreId } : {}),
          ...(publishedAt !== undefined
            ? { publishedAt: new Date(publishedAt) }
            : {}),
        },
        include: {
          genre: true,
        },
      });
    } catch (error) {
      this.handlePrismaError(error, `Book with ID ${id} not found`);
    }
  }

  // DELETE BOOK
  async remove(id: number) {
    await this.findOne(id);

    try {
      return await this.prisma.book.delete({
        where: { id },
      });
    } catch (error) {
      this.handlePrismaError(error, `Book with ID ${id} not found`);
    }
  }
}
