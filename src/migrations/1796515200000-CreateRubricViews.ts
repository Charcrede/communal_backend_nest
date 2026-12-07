import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateRubricViews1796515200000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(new Table({
      name: 'rubric_views',
      columns: [
        { name: 'view_day', type: 'date', isPrimary: true },
        { name: 'rubric_id', type: 'varchar', length: '36', isPrimary: true },
        { name: 'views', type: 'int', default: 0 },
      ],
    }), true);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('rubric_views', true);
  }
}
