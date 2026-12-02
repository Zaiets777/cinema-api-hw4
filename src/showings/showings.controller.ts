import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { CreateShowingDto } from './dto/create-showing.dto';
import { GetShowingsQueryDto } from './dto/get-showings-query.dto';
import {
  PaginatedShowingsResponseDto,
  ShowingItemDto,
} from './dto/paginated-showings-response.dto';
import { ShowingsService } from './showings.service';

@ApiTags('showings')
@Controller('showings')
export class ShowingsController {
  constructor(private readonly showingsService: ShowingsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Створити новий сеанс (тільки адмін)' })
  @ApiCreatedResponse({
    description: 'Сеанс успішно створено',
    type: ShowingItemDto,
  })
  @ApiBadRequestResponse({ description: 'Невалідні дані сеансу' })
  @ApiUnauthorizedResponse({ description: 'Необхідна автентифікація' })
  @ApiForbiddenResponse({ description: 'Доступ лише для адміністратора' })
  @ApiNotFoundResponse({ description: 'Фільм або зал не знайдено' })
  create(@Body() createShowingDto: CreateShowingDto) {
    return this.showingsService.create(createShowingDto);
  }

  @Public()
  @Get()
  @ApiOperation({
    summary: 'Отримати список сеансів із фільтрацією, сортуванням та пагінацією',
  })
  @ApiOkResponse({
    description: 'Сторінка сеансів',
    type: PaginatedShowingsResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Невалідні query-параметри' })
  findAll(@Query() query: GetShowingsQueryDto) {
    return this.showingsService.findAll(query);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Отримати сеанс за ID' })
  @ApiOkResponse({
    description: 'Дані сеансу',
    type: ShowingItemDto,
  })
  @ApiBadRequestResponse({ description: 'Невалідний формат UUID' })
  @ApiNotFoundResponse({ description: 'Сеанс не знайдено' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.showingsService.findOne(id);
  }
}