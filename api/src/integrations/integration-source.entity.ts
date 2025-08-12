import { Entity, Column, ManyToOne } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { IntegrationType } from '../common/enums';
import { Airport } from '../airports/airport.entity';

@Entity('integration_sources')
export class IntegrationSource extends BaseEntity {
  @Column({
    type: 'enum',
    enum: IntegrationType,
  })
  type: IntegrationType;

  @Column({ type: 'json' })
  config: any;

  @Column({ default: 'active' })
  status: string;

  @ManyToOne(() => Airport)
  airport: Airport;

  @Column()
  airportId: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  lastSyncAt?: Date;

  @Column({ default: 0 })
  syncCount: number;

  @Column({ default: 0 })
  errorCount: number;
}
