import { Entity, Column, ManyToOne, Index } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { Airport } from '../airports/airport.entity';
import { ScreenProfile } from './screen-profile.entity';

@Entity('screens')
@Index(['name', 'airportId'], { unique: true })
export class Screen extends BaseEntity {
  @Column()
  name: string;

  @ManyToOne(() => Airport)
  airport: Airport;

  @Column()
  airportId: number;

  @ManyToOne(() => ScreenProfile)
  profile: ScreenProfile;

  @Column()
  profileId: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'simple-array', nullable: true })
  tags?: string[];

  @Column({ nullable: true })
  location?: string;

  @Column({ nullable: true })
  description?: string;
}
