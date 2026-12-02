import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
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
import { CreateHallDto } from './dto/create-hall.dto';
import { HallsService } from './halls.service';

@ApiTags('halls')
@Controller('halls')
export class HallsController {
  constructor(private readonly hallsService: HallsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Створити новий зал (тільки адмін)' })
  @ApiCreatedResponse({ description: 'Зал успішно створено' })
  @ApiBadRequestResponse({ description: 'Невалідні дані залу' })
  @ApiUnauthorizedResponse({ description: 'Необхідна автентифікація' })
  @ApiForbiddenResponse({ description: 'Доступ лише для адміністратора' })
  @ApiConflictResponse({ description: 'Зал із такою назвою вже існує' })
  create(@Body() createHallDto: CreateHallDto) {
    return this.hallsService.create(createHallDto);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Отримати список усіх залів' })
  @ApiOkResponse({ description: 'Список залів' })
  findAll() {
    return this.hallsService.findAll();
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Отримати зал за ID' })
  @ApiOkResponse({ description: 'Дані залу' })
  @ApiBadRequestResponse({ description: 'Невалідний формат UUID' })
  @ApiNotFoundResponse({ description: 'Зал не знайдено' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.hallsService.findOne(id);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити зал (тільки адмін)' })
  @ApiNoContentResponse({ description: 'Зал успішно видалено' })
  @ApiBadRequestResponse({ description: 'Невалідний формат UUID' })
  @ApiUnauthorizedResponse({ description: 'Необхідна автентифікація' })
  @ApiForbiddenResponse({ description: 'Доступ лише для адміністратора' })
  @ApiNotFoundResponse({ description: 'Зал не знайдено' })
  @ApiConflictResponse({ description: 'Неможливо видалити зал із сеансами' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.hallsService.remove(id);
  }
}