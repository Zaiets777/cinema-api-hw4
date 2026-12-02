import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Film } from './entities/film.entity';
import { Showing } from '../showings/entities/showing.entity';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';

@Injectable()
export class FilmsService {
  constructor(
    @InjectRepository(Film)
    private readonly filmsRepository: Repository<Film>,
    @InjectRepository(Showing)
    private readonly showingsRepository: Repository<Showing>,
  ) {}

  async create(createFilmDto: CreateFilmDto): Promise<Film> {
    const film = this.filmsRepository.create(createFilmDto);
    return this.filmsRepository.save(film);
  }

  async findAll(): Promise<Film[]> {
    return this.filmsRepository.find();
  }

  async findOne(id: string): Promise<Film> {
    const film = await this.filmsRepository.findOneBy({ id });
    if (!film) {
      throw new NotFoundException(`Фільм з id "${id}" не знайдено`);
    }
    return film;
  }

  async update(id: string, updateFilmDto: UpdateFilmDto): Promise<Film> {
    const film = await this.findOne(id);
    Object.assign(film, updateFilmDto);
    return this.filmsRepository.save(film);
  }

  async remove(id: string): Promise<void> {
    const film = await this.findOne(id);
    const hasShowings = await this.showingsRepository.existsBy({ filmId: id });
    if (hasShowings) {
      throw new ConflictException(
        'Неможливо видалити фільм, оскільки для нього існують сеанси',
      );
    }
    await this.filmsRepository.remove(film);
  }
}