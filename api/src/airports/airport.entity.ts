import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';

@Entity('airports')
export class Airport extends BaseEntity {
  @Column({ unique: true, length: 3 })
  iata: string;

  @Column({ unique: true, length: 4 })
  icao: string;

  @Column()
  name: string;

  @Column()
  timezone: string;

  @Column()
  country: string;

  @Column()
  city: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true })
  latitude?: number;

  @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true })
  longitude?: number;
}
