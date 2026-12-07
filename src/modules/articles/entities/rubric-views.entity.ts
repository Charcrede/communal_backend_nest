import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('rubric_views')
export class RubricViews {
  @PrimaryColumn({ type: 'date' })
  view_day: string;

  @PrimaryColumn({ type: 'varchar', length: 36 })
  rubric_id: string;

  @Column({ type: 'int', default: 0 })
  views: number;
}
