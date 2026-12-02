import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import { AuthUser } from '../auth/decorators/current-user.decorator';
import { Showing } from '../showings/entities/showing.entity';
import { UserRole } from '../users/entities/user.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingSeat } from './entities/booking-seat.entity';
import { Booking } from './entities/booking.entity';

const UNIQUE_VIOLATION = '23505';

@Injectable()
export class BookingsService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    @InjectRepository(Booking)
    private readonly bookingsRepository: Repository<Booking>,
    @InjectRepository(BookingSeat)
    private readonly bookingSeatsRepository: Repository<BookingSeat>,
    @InjectRepository(Showing)
    private readonly showingsRepository: Repository<Showing>,
  ) {}

  async create(
    showingId: string,
    userId: string,
    createBookingDto: CreateBookingDto,
  ) {
    const showing = await this.showingsRepository.findOne({
      where: { id: showingId },
      relations: { hall: true },
    });

    if (!showing) {
      throw new NotFoundException(`Сеанс з id "${showingId}" не знайдено`);
    }

    const { rows, seatsPerRow } = showing.hall;

    for (const item of createBookingDto.seats) {
      if (
        item.row < 1 ||
        item.row > rows ||
        item.seat < 1 ||
        item.seat > seatsPerRow
      ) {
        throw new BadRequestException(
          `Місце (ряд ${item.row}, місце ${item.seat}) виходить за межі залу (${rows} рядів по ${seatsPerRow} місць)`,
        );
      }
    }

    const totalPrice = showing.price * createBookingDto.seats.length;

    try {
      const savedBooking = await this.dataSource.transaction(
        async (manager) => {
          const booking = manager.create(Booking, {
            showingId,
            userId,
            totalPrice,
          });
          await manager.save(booking);

          const bookingSeats = createBookingDto.seats.map((item) =>
            manager.create(BookingSeat, {
              bookingId: booking.id,
              showingId,
              row: item.row,
              seat: item.seat,
            }),
          );
          await manager.save(bookingSeats);

          booking.seats = bookingSeats;
          return booking;
        },
      );

      return this.formatBooking(savedBooking);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const driverError = error.driverError as { code?: string };
        if (driverError.code === UNIQUE_VIOLATION) {
          throw new ConflictException('Одне або кілька місць уже заброньовані');
        }
      }
      throw error;
    }
  }

  async findAll() {
    const bookings = await this.bookingsRepository.find({
      relations: { seats: true },
      order: { createdAt: 'DESC' },
    });
    return bookings.map((b) => this.formatBooking(b));
  }

  async findMy(userId: string) {
    const bookings = await this.bookingsRepository.find({
      where: { userId },
      relations: {
        seats: true,
        showing: {
          film: true,
          hall: true,
        },
      },
      order: { createdAt: 'DESC' },
    });

    return bookings.map((booking) => ({
      id: booking.id,
      showingId: booking.showingId,
      userId: booking.userId,
      totalPrice: booking.totalPrice,
      createdAt: booking.createdAt,
      seats: (booking.seats ?? []).map((s) => ({
        row: s.row,
        seat: s.seat,
      })),
      showing: {
        id: booking.showing.id,
        startsAt: booking.showing.startsAt,
        price: booking.showing.price,
        filmTitle: booking.showing.film.title,
        hallName: booking.showing.hall.name,
      },
    }));
  }

  async findByShowing(showingId: string) {
    const showingExists = await this.showingsRepository.existsBy({
      id: showingId,
    });
    if (!showingExists) {
      throw new NotFoundException(`Сеанс з id "${showingId}" не знайдено`);
    }

    const bookings = await this.bookingsRepository.find({
      where: { showingId },
      relations: { seats: true },
      order: { createdAt: 'DESC' },
    });
    return bookings.map((b) => this.formatBooking(b));
  }

  async getSeatsForShowing(showingId: string) {
    const showing = await this.showingsRepository.findOne({
      where: { id: showingId },
      relations: { hall: true },
    });

    if (!showing) {
      throw new NotFoundException(`Сеанс з id "${showingId}" не знайдено`);
    }

    const bookedSeats = await this.bookingSeatsRepository.findBy({ showingId });
    const bookedSet = new Set(bookedSeats.map((s) => `${s.row}:${s.seat}`));

    const seats: { row: number; seat: number; isBooked: boolean }[] = [];
    for (let row = 1; row <= showing.hall.rows; row++) {
      for (let seat = 1; seat <= showing.hall.seatsPerRow; seat++) {
        seats.push({
          row,
          seat,
          isBooked: bookedSet.has(`${row}:${seat}`),
        });
      }
    }

    return seats;
  }

  async remove(id: string, currentUser: AuthUser): Promise<void> {
    const booking = await this.bookingsRepository.findOneBy({ id });
    if (!booking) {
      throw new NotFoundException(`Бронювання з id "${id}" не знайдено`);
    }

    if (
      currentUser.role !== UserRole.ADMIN &&
      booking.userId !== currentUser.id
    ) {
      throw new ForbiddenException(
        'Ви можете скасовувати лише власні бронювання',
      );
    }

    await this.bookingsRepository.remove(booking);
  }

  private formatBooking(booking: Booking) {
    return {
      id: booking.id,
      showingId: booking.showingId,
      userId: booking.userId,
      totalPrice: booking.totalPrice,
      createdAt: booking.createdAt,
      seats: (booking.seats ?? []).map((s) => ({
        row: s.row,
        seat: s.seat,
      })),
    };
  }
}