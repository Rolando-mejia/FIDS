import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { JobStatus } from '../common/enums';

@Entity('job_logs')
@Index(['queue', 'name'])
@Index(['status'])
export class JobLog extends BaseEntity {
  @Column()
  queue: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: JobStatus,
  })
  status: JobStatus;

  @Column({ default: 0 })
  attempts: number;

  @Column({ type: 'text', nullable: true })
  error?: string;

  @Column({ type: 'json', nullable: true })
  data?: any;

  @Column({ nullable: true })
  startedAt?: Date;

  @Column({ nullable: true })
  completedAt?: Date;
}
