import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import {
  TokenPairResponseDto,
  UserProfileResponseDto,
} from './dto/auth-response.dto';
import { Public } from './decorators/public.decorator';
import { type AuthUser, CurrentUser } from './decorators/current-user.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Реєстрація нового користувача (роль завжди user)' })
  @ApiCreatedResponse({
    description: 'Користувача успішно створено',
    type: UserProfileResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Некоректний формат пошти або пароль коротший за 8 символів',
  })
  @ApiConflictResponse({
    description: 'Користувач з такою поштою вже існує',
  })
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Вхід користувача та отримання пари токенів' })
  @ApiOkResponse({
    description: 'Успішний вхід',
    type: TokenPairResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Невалідні дані запиту' })
  @ApiUnauthorizedResponse({ description: 'Невірна пошта або пароль' })
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Оновлення пари токенів (ротація refresh-токена)' })
  @ApiOkResponse({
    description: 'Нова пара токенів',
    type: TokenPairResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Невалідні дані запиту' })
  @ApiUnauthorizedResponse({
    description: 'Refresh-токен недійсний, прострочений або вже використаний',
  })
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Вихід і відкликання refresh-токена' })
  @ApiNoContentResponse({ description: 'Токен успішно відкликано' })
  @ApiBadRequestResponse({ description: 'Невалідні дані запиту' })
  @ApiUnauthorizedResponse({ description: 'Необхідна автентифікація' })
  @ApiNotFoundResponse({
    description: 'Refresh-токен не знайдено або належить іншому користувачу',
  })
  logout(@CurrentUser() user: AuthUser, @Body() dto: RefreshTokenDto) {
    return this.authService.logout(user.id, dto.refreshToken);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Отримати дані поточного користувача' })
  @ApiOkResponse({
    description: 'Профіль поточного користувача',
    type: UserProfileResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Необхідна автентифікація' })
  getMe(@CurrentUser() user: AuthUser) {
    return this.authService.getMe(user.id);
  }
}