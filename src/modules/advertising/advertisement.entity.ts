import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '@/common/entities/base.entity';

export const adPlacements = ['home-top', 'home-feed', 'rubric', 'article-top', 'article-end'] as const;
export type AdPlacement = typeof adPlacements[number];

@Entity('advertisements')
@Index('IDX_ads_window', ['enabled', 'starts_at', 'ends_at'])
export class Advertisement extends BaseEntity {
  @Column({ length: 150 })
  title: string;

  @Column({ length: 1500 })
  image_url: string;

  @Column({ length: 1500 })
  target_url: string;

  @Column('simple-json')
  placements: AdPlacement[];

  @Column('datetime')
  starts_at: Date;

  @Column('datetime')
  ends_at: Date;

  @Column({ default: true })
  enabled: boolean;
}
