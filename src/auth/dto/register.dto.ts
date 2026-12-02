import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'user@cinema.local' })
  @IsEmail({}, { message: 'Некоректний формат електронної пошти' })
  email: string;

  @ApiProperty({ example: 'SecretPass123', minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'Пароль має містити щонайменше 8 символів' })
  password: string;
}