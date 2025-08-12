import { Entity, Column, ManyToOne, Index } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { FlightStatus } from '../common/enums';
import { Airline } from '../airlines/airline.entity';
import { Airport } from '../airports/airport.entity';

@Entity('flights')
@Index(['flightNumber', 'scheduledTime'])
@Index(['airportId'])
@Index(['status'])
export class Flight extends BaseEntity {
  @Column()
  flightNumber: string;

  @ManyToOne(() => Airline)
  airline: Airline;

  @Column()
  airlineId: number;

  @ManyToOne(() => Airport)
  originAirport: Airport;

  @Column()
  originAirportId: number;

  @ManyToOne(() => Airport)
  destinationAirport: Airport;

  @Column()
  destinationAirportId: number;

  @Column()
  scheduledTime: Date;

  @Column({ nullable: true })
  estimatedTime?: Date;

  @Column({ nullable: true })
  actualTime?: Date;

  @Column({ nullable: true })
  gate?: string;

  @Column({ nullable: true })
  belt?: string;

  @Column({ nullable: true })
  terminal?: string;

  @Column({
    type: 'enum',
    enum: FlightStatus,
    default: FlightStatus.SCHEDULED,
  })
  status: FlightStatus;

  @Column({ nullable: true })
  lastSource?: string;

  @Column({ type: 'json', nullable: true })
  extraMeta?: any;

  @ManyToOne(() => Airport)
  airport: Airport;

  @Column()
  airportId: number;

  @Column({ default: 'departure' })
  type: string; // 'departure' or 'arrival'
}
