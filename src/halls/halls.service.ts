import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hall } from './entities/hall.entity';
import { Showing } from '../showings/entities/showing.entity';
import { CreateHallDto } from './dto/create-hall.dto';

@Injectable()
export class HallsService {
  constructor(
    @InjectRepository(Hall)
    private readonly hallsRepository: Repository<Hall>,
    @InjectRepository(Showing)
    private readonly showingsRepository: Repository<Showing>,
  ) {}

  async create(createHallDto: CreateHallDto): Promise<Hall> {
    const exists = await this.hallsRepository.existsBy({
      name: createHallDto.name,
    });
    if (exists) {
      throw new ConflictException(
        `Зал з назвою "${createHallDto.name}" вже існує`,
      );
    }

    const hall = this.hallsRepository.create(createHallDto);
    return this.hallsRepository.save(hall);
  }

  async findAll(): Promise<Hall[]> {
    return this.hallsRepository.find();
  }

  async findOne(id: string): Promise<Hall> {
    const hall = await this.hallsRepository.findOneBy({ id });
    if (!hall) {
      throw new NotFoundException(`Зал з id "${id}" не знайдено`);
    }
    return hall;
  }

  async remove(id: string): Promise<void> {
    const hall = await this.findOne(id);
    const hasShowings = await this.showingsRepository.existsBy({ hallId: id });
    if (hasShowings) {
      throw new ConflictException(
        'Неможливо видалити зал, оскільки в ньому заплановані сеанси',
      );
    }
    await this.hallsRepository.remove(hall);
  }
}