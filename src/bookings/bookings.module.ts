import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { Booking } from './entities/booking.entity';
import { BookingSeat } from './entities/booking-seat.entity';
import { Showing } from '../showings/entities/showing.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Booking, BookingSeat, Showing])],
  controllers: [BookingsController],
  providers: [BookingsService],
})
export class BookingsModule {}