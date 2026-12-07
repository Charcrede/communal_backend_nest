import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('home_selection')
export class HomeSelection {
  @PrimaryColumn({ type: 'varchar', length: 12 })
  id: string;

  @Column('simple-json')
  article_ids: string[];
}
