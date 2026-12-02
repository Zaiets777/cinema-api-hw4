import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Showing } from './entities/showing.entity';
import { Film } from '../films/entities/film.entity';
import { Hall } from '../halls/entities/hall.entity';
import { CreateShowingDto } from './dto/create-showing.dto';
import { GetShowingsQueryDto } from './dto/get-showings-query.dto';
import {
  PaginatedShowingsResponseDto,
  ShowingItemDto,
} from './dto/paginated-showings-response.dto';

@Injectable()
export class ShowingsService {
  constructor(
    @InjectRepository(Showing)
    private readonly showingsRepository: Repository<Showing>,
    @InjectRepository(Film)
    private readonly filmsRepository: Repository<Film>,
    @InjectRepository(Hall)
    private readonly hallsRepository: Repository<Hall>,
  ) {}

  async create(createShowingDto: CreateShowingDto): Promise<ShowingItemDto> {
    const film = await this.filmsRepository.findOneBy({
      id: createShowingDto.filmId,
    });
    if (!film) {
      throw new NotFoundException(
        `Фільм з id "${createShowingDto.filmId}" не знайдено`,
      );
    }

    const hall = await this.hallsRepository.findOneBy({
      id: createShowingDto.hallId,
    });
    if (!hall) {
      throw new NotFoundException(
        `Зал з id "${createShowingDto.hallId}" не знайдено`,
      );
    }

    const showing = this.showingsRepository.create({
      filmId: createShowingDto.filmId,
      hallId: createShowingDto.hallId,
      startsAt: new Date(createShowingDto.startsAt),
      price: createShowingDto.price,
    });

    const saved = await this.showingsRepository.save(showing);

    return {
      id: saved.id,
      filmId: saved.filmId,
      filmTitle: film.title,
      hallId: saved.hallId,
      hallName: hall.name,
      startsAt: saved.startsAt,
      price: saved.price,
    };
  }

  async findAll(
    query: GetShowingsQueryDto,
  ): Promise<PaginatedShowingsResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const sortOrder = (query.sort ?? 'asc').toUpperCase() as 'ASC' | 'DESC';

    const qb = this.showingsRepository
      .createQueryBuilder('showing')
      .leftJoinAndSelect('showing.film', 'film')
      .leftJoinAndSelect('showing.hall', 'hall');

    if (query.filmId) {
      qb.andWhere('showing.filmId = :filmId', { filmId: query.filmId });
    }

    if (query.date) {
      const startOfDay = new Date(`${query.date}T00:00:00.000Z`);
      const nextDay = new Date(startOfDay);
      nextDay.setUTCDate(nextDay.getUTCDate() + 1);

      qb.andWhere('showing.startsAt >= :startOfDay', { startOfDay });
      qb.andWhere('showing.startsAt < :nextDay', { nextDay });
    }

    qb.orderBy('showing.startsAt', sortOrder)
      .addOrderBy('showing.id', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [rows, total] = await qb.getManyAndCount();

    const items: ShowingItemDto[] = rows.map((showing) => ({
      id: showing.id,
      filmId: showing.filmId,
      filmTitle: showing.film.title,
      hallId: showing.hallId,
      hallName: showing.hall.name,
      startsAt: showing.startsAt,
      price: showing.price,
    }));

    return {
      items,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<ShowingItemDto> {
    const showing = await this.showingsRepository.findOne({
      where: { id },
      relations: { film: true, hall: true },
    });

    if (!showing) {
      throw new NotFoundException(`Сеанс з id "${id}" не знайдено`);
    }

    return {
      id: showing.id,
      filmId: showing.filmId,
      filmTitle: showing.film.title,
      hallId: showing.hallId,
      hallName: showing.hall.name,
      startsAt: showing.startsAt,
      price: showing.price,
    };
  }
}