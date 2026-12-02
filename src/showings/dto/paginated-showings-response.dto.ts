import { ApiProperty } from '@nestjs/swagger';

export class ShowingItemDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  filmId: string;

  @ApiProperty({ example: 'Інтерстеллар' })
  filmTitle: string;

  @ApiProperty({ format: 'uuid' })
  hallId: string;

  @ApiProperty({ example: 'Зал 1 (IMAX)' })
  hallName: string;

  @ApiProperty({ example: '2026-12-10T18:00:00.000Z' })
  startsAt: Date;

  @ApiProperty({ example: 15000, description: 'Ціна квитка в копійках' })
  price: number;
}

export class PaginatedShowingsResponseDto {
  @ApiProperty({ type: [ShowingItemDto] })
  items: ShowingItemDto[];

  @ApiProperty({ example: 12 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;
}