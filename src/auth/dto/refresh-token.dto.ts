import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({ example: '9f86d081884c7d659a2feaa0c55ad015...' })
  @IsString()
  @IsNotEmpty({ message: 'refreshToken обовʼязковий' })
  refreshToken: string;
}