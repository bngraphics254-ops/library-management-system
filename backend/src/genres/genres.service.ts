import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateGenreDto } from './dto/create-genre.dto.js';
import { UpdateGenreDto } from './dto/update-genre.dto.js';

@Injectable()
export class GenresService {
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

  // Create a genre
  async create(createGenreDto: CreateGenreDto) {
    const existingGenre = await this.prisma.genre.findUnique({
      where: {
        name: createGenreDto.name,
      },
    });

    if (existingGenre) {
      throw new ConflictException('Genre already exists');
    }

    try {
      return await this.prisma.genre.create({
        data: createGenreDto,
      });
    } catch (error) {
      this.handlePrismaError(error, 'Genre could not be created');
    }
  }

  // Get all genres
  async findAll() {
    return this.prisma.genre.findMany({
      include: {
        _count: {
          select: {
            books: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  // Get one genre
  async findOne(id: number) {
    const genre = await this.prisma.genre.findUnique({
      where: { id },
      include: {
        books: true,
      },
    });

    if (!genre) {
      throw new NotFoundException(`Genre with ID ${id} not found`);
    }

    return genre;
  }

  // Update a genre
  async update(id: number, updateGenreDto: UpdateGenreDto) {
    await this.findOne(id);

    if (updateGenreDto.name) {
      const existingGenre = await this.prisma.genre.findUnique({
        where: {
          name: updateGenreDto.name,
        },
      });

      if (existingGenre && existingGenre.id !== id) {
        throw new ConflictException('Genre name already exists');
      }
    }

    try {
      return await this.prisma.genre.update({
        where: { id },
        data: updateGenreDto,
      });
    } catch (error) {
      this.handlePrismaError(error, `Genre with ID ${id} not found`);
    }
  }

  // Delete a genre
  async remove(id: number) {
    await this.findOne(id);

    try {
      return await this.prisma.genre.delete({
        where: { id },
      });
    } catch (error) {
      this.handlePrismaError(error, `Genre with ID ${id} not found`);
    }
  }
}
