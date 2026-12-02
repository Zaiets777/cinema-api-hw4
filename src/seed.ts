import * as bcrypt from 'bcrypt';
import { BookingSeat } from './bookings/entities/booking-seat.entity';
import { Booking } from './bookings/entities/booking.entity';
import { AppDataSource } from './data-source';
import { Film } from './films/entities/film.entity';
import { Hall } from './halls/entities/hall.entity';
import { Showing } from './showings/entities/showing.entity';
import { User, UserRole } from './users/entities/user.entity';

const BCRYPT_ROUNDS = 10;

async function seed() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error('ADMIN_EMAIL та ADMIN_PASSWORD мають бути задані в .env');
  }

  await AppDataSource.initialize();

  try {
    const userRepo = AppDataSource.getRepository(User);
    const filmRepo = AppDataSource.getRepository(Film);
    const hallRepo = AppDataSource.getRepository(Hall);
    const showingRepo = AppDataSource.getRepository(Showing);
    const bookingRepo = AppDataSource.getRepository(Booking);
    const bookingSeatRepo = AppDataSource.getRepository(BookingSeat);

    // 1. Адміністратор
    let admin = await userRepo.findOneBy({ email: adminEmail });
    if (!admin) {
      const passwordHash = await bcrypt.hash(adminPassword, BCRYPT_ROUNDS);
      admin = await userRepo.save(
        userRepo.create({
          email: adminEmail,
          passwordHash,
          role: UserRole.ADMIN,
        }),
      );
    }

    // 2. Фільми (мінімум 2)
    const filmsData = [
      { title: 'Інтерстеллар', durationMinutes: 169, releaseYear: 2014 },
      { title: 'Дюна: Частина друга', durationMinutes: 166, releaseYear: 2024 },
    ];

    const films: Film[] = [];
    for (const data of filmsData) {
      let film = await filmRepo.findOneBy({ title: data.title });
      if (!film) {
        film = await filmRepo.save(filmRepo.create(data));
      }
      films.push(film);
    }

    // 3. Зали (мінімум 2)
    const hallsData = [
      { name: 'Зал 1 (IMAX)', rows: 8, seatsPerRow: 12 },
      { name: 'Зал 2 (VIP)', rows: 5, seatsPerRow: 8 },
    ];

    const halls: Hall[] = [];
    for (const data of hallsData) {
      let hall = await hallRepo.findOneBy({ name: data.name });
      if (!hall) {
        hall = await hallRepo.save(hallRepo.create(data));
      }
      halls.push(hall);
    }

    // 4. Сеанси (мінімум 4 у різні дати)
    const showingsData = [
      {
        filmId: films[0].id,
        hallId: halls[0].id,
        startsAt: new Date('2027-01-10T18:00:00.000Z'),
        price: 18000,
      },
      {
        filmId: films[0].id,
        hallId: halls[1].id,
        startsAt: new Date('2027-01-11T19:30:00.000Z'),
        price: 25000,
      },
      {
        filmId: films[1].id,
        hallId: halls[0].id,
        startsAt: new Date('2027-01-12T17:00:00.000Z'),
        price: 20000,
      },
      {
        filmId: films[1].id,
        hallId: halls[1].id,
        startsAt: new Date('2027-01-13T20:00:00.000Z'),
        price: 27000,
      },
    ];

    const showings: Showing[] = [];
    for (const data of showingsData) {
      let showing = await showingRepo.findOneBy({
        filmId: data.filmId,
        hallId: data.hallId,
        startsAt: data.startsAt,
      });
      if (!showing) {
        showing = await showingRepo.save(showingRepo.create(data));
      }
      showings.push(showing);
    }

    // 5. Бронювання (мінімум 1)
    const firstShowing = showings[0];
    const existingBooking = await bookingRepo.findOneBy({
      showingId: firstShowing.id,
    });

    if (!existingBooking) {
      const seatsToBook = [
        { row: 3, seat: 5 },
        { row: 3, seat: 6 },
      ];

      const booking = await bookingRepo.save(
        bookingRepo.create({
          showingId: firstShowing.id,
          userId: admin.id,
          totalPrice: firstShowing.price * seatsToBook.length,
        }),
      );

      const bookingSeats = seatsToBook.map((s) =>
        bookingSeatRepo.create({
          bookingId: booking.id,
          showingId: firstShowing.id,
          row: s.row,
          seat: s.seat,
        }),
      );
      await bookingSeatRepo.save(bookingSeats);
    }

    console.log('Seed completed successfully!');
  } finally {
    await AppDataSource.destroy();
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});