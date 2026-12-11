"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateRubricViews1796515200000 = void 0;
const typeorm_1 = require("typeorm");
class CreateRubricViews1796515200000 {
    async up(queryRunner) {
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'rubric_views',
            columns: [
                { name: 'view_day', type: 'date', isPrimary: true },
                { name: 'rubric_id', type: 'varchar', length: '36', isPrimary: true },
                { name: 'views', type: 'int', default: 0 },
            ],
        }), true);
    }
    async down(queryRunner) {
        await queryRunner.dropTable('rubric_views', true);
    }
}
exports.CreateRubricViews1796515200000 = CreateRubricViews1796515200000;
//# sourceMappingURL=1796515200000-CreateRubricViews.js.map