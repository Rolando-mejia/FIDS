import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { Language } from '../common/enums';

@Entity('translation_cache')
@Index(['key', 'lang'], { unique: true })
@Index(['expiresAt'])
export class TranslationCache extends BaseEntity {
  @Column()
  key: string;

  @Column({
    type: 'enum',
    enum: Language,
  })
  lang: Language;

  @Column({ type: 'text' })
  text: string;

  @Column({ default: 'mock' })
  provider: string;

  @Column({ nullable: true })
  checksum?: string;

  @Column({ nullable: true })
  expiresAt?: Date;

  @Column({ default: 0 })
  usageCount: number;
}
