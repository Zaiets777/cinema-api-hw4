import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { FilmsService } from './films.service';

@ApiTags('films')
@Controller('films')
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Створити новий фільм (тільки адмін)' })
  @ApiCreatedResponse({ description: 'Фільм успішно створено' })
  @ApiBadRequestResponse({ description: 'Невалідні дані фільму' })
  @ApiUnauthorizedResponse({ description: 'Необхідна автентифікація' })
  @ApiForbiddenResponse({ description: 'Доступ лише для адміністратора' })
  create(@Body() createFilmDto: CreateFilmDto) {
    return this.filmsService.create(createFilmDto);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Отримати список усіх фільмів' })
  @ApiOkResponse({ description: 'Список фільмів' })
  findAll() {
    return this.filmsService.findAll();
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Отримати фільм за ID' })
  @ApiOkResponse({ description: 'Дані фільму' })
  @ApiBadRequestResponse({ description: 'Невалідний формат UUID' })
  @ApiNotFoundResponse({ description: 'Фільм не знайдено' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.filmsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Оновити дані фільму (тільки адмін)' })
  @ApiOkResponse({ description: 'Фільм успішно оновлено' })
  @ApiBadRequestResponse({ description: 'Невалідні дані або формат UUID' })
  @ApiUnauthorizedResponse({ description: 'Необхідна автентифікація' })
  @ApiForbiddenResponse({ description: 'Доступ лише для адміністратора' })
  @ApiNotFoundResponse({ description: 'Фільм не знайдено' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateFilmDto: UpdateFilmDto,
  ) {
    return this.filmsService.update(id, updateFilmDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити фільм (тільки адмін)' })
  @ApiNoContentResponse({ description: 'Фільм успішно видалено' })
  @ApiBadRequestResponse({ description: 'Невалідний формат UUID' })
  @ApiUnauthorizedResponse({ description: 'Необхідна автентифікація' })
  @ApiForbiddenResponse({ description: 'Доступ лише для адміністратора' })
  @ApiNotFoundResponse({ description: 'Фільм не знайдено' })
  @ApiConflictResponse({ description: 'Неможливо видалити фільм із сеансами' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.filmsService.remove(id);
  }
}