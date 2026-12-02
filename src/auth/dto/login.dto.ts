import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'user@cinema.local' })
  @IsEmail({}, { message: 'Некоректний формат електронної пошти' })
  email: string;

  @ApiProperty({ example: 'SecretPass123' })
  @IsString()
  @IsNotEmpty({ message: 'Пароль обовʼязковий' })
  password: string;
}