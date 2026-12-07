import type { ArticleStatus } from "../dto/create-article.dto";
  import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
  import { BaseEntity } from '@/common/entities/base.entity';
  import { Rubric } from '@/modules/rubrics/entities/rubric.entity';
  import { Admin } from '@/modules/admins/entities/admin.entity';
  import { Media } from '@/modules/media/entities/media.entity';

  @Entity('articles')
  export class Article extends BaseEntity {
    @Column({ length: 2000 })
    title: string;

    @Column('text')
    content: string;

    @Column('uuid', { nullable: true })
    rubric_id: string | null;

    @Column({ type: 'varchar', length: 12, default: 'published' })
    status: ArticleStatus;

    @Column({ type: 'datetime', nullable: true })
    publish_at: Date | null;

    @Column({ length: 2000 })
    head: string;

    @Column('uuid')
    created_by: string;

    @ManyToOne(() => Rubric, (rubric) => rubric.articles)
    @JoinColumn({ name: 'rubric_id' })
    rubric: Rubric;

    @ManyToOne(() => Admin, (admin) => admin.articles)
    @JoinColumn({ name: 'created_by' })
    creator: Admin;

    @OneToMany(() => Media, (media) => media.article)
    media: Media[];
  }