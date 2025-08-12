import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';

@Entity('airlines')
export class Airline extends BaseEntity {
  @Column({ unique: true, length: 2 })
  iata: string;

  @Column({ unique: true, length: 3 })
  icao: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  logoUrl?: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  country?: string;

  @Column({ nullable: true })
  website?: string;
}
