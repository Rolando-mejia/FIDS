import { Entity, Column, ManyToOne, Index } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { Airport } from '../airports/airport.entity';
import { MessageType } from '../common/enums';

@Entity('messages')
@Index(['activeFrom', 'activeTo'])
@Index(['airportId'])
export class Message extends BaseEntity {
  @Column({
    type: 'enum',
    enum: MessageType,
  })
  type: MessageType;

  @Column({ type: 'text' })
  content: string;

  @Column({ default: 1 })
  priority: number;

  @Column()
  activeFrom: Date;

  @Column()
  activeTo: Date;

  @ManyToOne(() => Airport)
  airport: Airport;

  @Column()
  airportId: number;

  @Column({ type: 'json', nullable: true })
  screenTargeting?: any;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  title?: string;

  @Column({ default: false })
  requiresTranslation: boolean;
}
