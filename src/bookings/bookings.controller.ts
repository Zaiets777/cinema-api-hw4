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
import { type AuthUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@ApiTags('bookings')
@Controller()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post('showings/:id/bookings')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Забронювати місця на сеанс' })
  @ApiCreatedResponse({ description: 'Бронювання успішно створено' })
  @ApiBadRequestResponse({
    description: 'Невалідні дані або місце виходить за межі залу',
  })
  @ApiUnauthorizedResponse({ description: 'Необхідна автентифікація' })
  @ApiNotFoundResponse({ description: 'Сеанс не знайдено' })
  @ApiConflictResponse({ description: 'Одне або кілька місць уже заброньовані' })
  create(
    @Param('id', ParseUUIDPipe) showingId: string,
    @CurrentUser() user: AuthUser,
    @Body() createBookingDto: CreateBookingDto,
  ) {
    return this.bookingsService.create(showingId, user.id, createBookingDto);
  }

  @Get('bookings')
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Отримати список усіх бронювань (тільки адмін)' })
  @ApiOkResponse({ description: 'Список усіх бронювань' })
  @ApiUnauthorizedResponse({ description: 'Необхідна автентифікація' })
  @ApiForbiddenResponse({ description: 'Доступ лише для адміністратора' })
  findAll() {
    return this.bookingsService.findAll();
  }

  @Get('bookings/my')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Отримати власні бронювання поточного користувача' })
  @ApiOkResponse({ description: 'Список власних бронювань із даними сеансу' })
  @ApiUnauthorizedResponse({ description: 'Необхідна автентифікація' })
  findMy(@CurrentUser() user: AuthUser) {
    return this.bookingsService.findMy(user.id);
  }

  @Get('showings/:id/bookings')
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Отримати бронювання для конкретного сеансу (тільки адмін)',
  })
  @ApiOkResponse({ description: 'Список бронювань сеансу' })
  @ApiBadRequestResponse({ description: 'Невалідний формат UUID' })
  @ApiUnauthorizedResponse({ description: 'Необхідна автентифікація' })
  @ApiForbiddenResponse({ description: 'Доступ лише для адміністратора' })
  @ApiNotFoundResponse({ description: 'Сеанс не знайдено' })
  findByShowing(@Param('id', ParseUUIDPipe) showingId: string) {
    return this.bookingsService.findByShowing(showingId);
  }

  @Public()
  @Get('showings/:id/seats')
  @ApiOperation({ summary: 'Отримати карту місць для сеансу' })
  @ApiOkResponse({ description: 'Карта місць із позначками зайнятості' })
  @ApiBadRequestResponse({ description: 'Невалідний формат UUID' })
  @ApiNotFoundResponse({ description: 'Сеанс не знайдено' })
  getSeats(@Param('id', ParseUUIDPipe) showingId: string) {
    return this.bookingsService.getSeatsForShowing(showingId);
  }

  @Delete('bookings/:id')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Скасувати бронювання (власне або будь-яке для адміна)',
  })
  @ApiNoContentResponse({ description: 'Бронювання успішно видалено' })
  @ApiBadRequestResponse({ description: 'Невалідний формат UUID' })
  @ApiUnauthorizedResponse({ description: 'Необхідна автентифікація' })
  @ApiForbiddenResponse({
    description: 'Заборонено скасовувати чуже бронювання',
  })
  @ApiNotFoundResponse({ description: 'Бронювання не знайдено' })
  remove(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.bookingsService.remove(id, user);
  }
}