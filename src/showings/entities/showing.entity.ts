import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Film } from '../../films/entities/film.entity';
import { Hall } from '../../halls/entities/hall.entity';
import { Booking } from '../../bookings/entities/booking.entity';

@Entity('showings')
export class Showing {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'film_id', type: 'uuid', nullable: false })
  filmId: string;

  @Column({ name: 'hall_id', type: 'uuid', nullable: false })
  hallId: string;

  @Column({ name: 'starts_at', type: 'timestamptz', nullable: false })
  startsAt: Date;

  @Column({ type: 'integer', nullable: false })
  price: number;

  @ManyToOne(() => Film, (film) => film.showings, { nullable: false })
  @JoinColumn({ name: 'film_id' })
  film: Film;

  @ManyToOne(() => Hall, (hall) => hall.showings, { nullable: false })
  @JoinColumn({ name: 'hall_id' })
  hall: Hall;

  @OneToMany(() => Booking, (booking) => booking.showing)
  bookings: Booking[];
}