import { Entity, Column, ManyToOne, Index } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { FlightMode, Language, ScreenTheme } from '../common/enums';

@Entity('screen_profiles')
export class ScreenProfile extends BaseEntity {
  @Column()
  name: string;

  @Column({ default: 'default' })
  layout: string;

  @Column({
    type: 'enum',
    enum: ScreenTheme,
    default: ScreenTheme.DAY,
  })
  theme: ScreenTheme;

  @Column({
    type: 'simple-array',
    default: 'es,en',
  })
  rotationLanguages: Language[];

  @Column({ default: 30 })
  rotationIntervalSec: number;

  @Column({ type: 'json', nullable: true })
  filters?: any;

  @Column({
    type: 'enum',
    enum: FlightMode,
    default: FlightMode.ALL,
  })
  mode: FlightMode;

  @Column({ default: true })
  isActive: boolean;
}
