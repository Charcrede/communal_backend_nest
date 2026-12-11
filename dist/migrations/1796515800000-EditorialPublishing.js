"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EditorialPublishing1796515800000 = void 0;
const typeorm_1 = require("typeorm");
class EditorialPublishing1796515800000 {
    async up(runner) {
        const table = await runner.getTable('articles');
        const rubric = table?.findColumnByName('rubric_id');
        if (!table || !rubric)
            throw new Error('La table articles est introuvable.');
        if (!rubric.isNullable) {
            const nullableRubric = rubric.clone();
            nullableRubric.isNullable = true;
            await runner.changeColumn(table, rubric, nullableRubric);
        }
        if (!table.findColumnByName('status'))
            await runner.addColumn('articles', new typeorm_1.TableColumn({
                name: 'status', type: 'varchar', length: '12', default: "'published'",
            }));
        if (!table.findColumnByName('publish_at'))
            await runner.addColumn('articles', new typeorm_1.TableColumn({
                name: 'publish_at', type: 'datetime', isNullable: true,
            }));
        await runner.createTable(new typeorm_1.Table({
            name: 'home_selection',
            columns: [
                { name: 'id', type: 'varchar', length: '12', isPrimary: true },
                { name: 'article_ids', type: 'text' },
            ],
        }), true);
        await runner.createTable(new typeorm_1.Table({
            name: 'advertisements',
            columns: [
                { name: 'id', type: 'varchar', length: '36', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
                { name: 'title', type: 'varchar', length: '150' },
                { name: 'image_url', type: 'varchar', length: '1500' },
                { name: 'target_url', type: 'varchar', length: '1500' },
                { name: 'placements', type: 'text' },
                { name: 'starts_at', type: 'datetime' },
                { name: 'ends_at', type: 'datetime' },
                { name: 'enabled', type: 'boolean', default: true },
                { name: 'created_at', type: 'datetime', default: 'CURRENT_TIMESTAMP' },
                { name: 'updated_at', type: 'datetime', default: 'CURRENT_TIMESTAMP' },
            ],
            indices: [{ name: 'IDX_ads_window', columnNames: ['enabled', 'starts_at', 'ends_at'] }],
        }), true);
    }
    async down(runner) {
        const [privateArticles] = await runner.query("SELECT COUNT(*) AS total FROM articles WHERE status <> 'published' OR rubric_id IS NULL");
        const [campaigns] = await runner.query('SELECT COUNT(*) AS total FROM advertisements');
        const [selection] = await runner.query('SELECT COUNT(*) AS total FROM home_selection');
        if ([privateArticles, campaigns, selection].some(row => Number(row.total) > 0)) {
            throw new Error('Le retour supprimerait des données éditoriales ou rendrait des articles privés publics.');
        }
        await runner.dropTable('advertisements');
        await runner.dropTable('home_selection');
        await runner.dropColumn('articles', 'publish_at');
        await runner.dropColumn('articles', 'status');
        const table = await runner.getTable('articles');
        const rubric = table?.findColumnByName('rubric_id');
        if (table && rubric?.isNullable) {
            const requiredRubric = rubric.clone();
            requiredRubric.isNullable = false;
            await runner.changeColumn(table, rubric, requiredRubric);
        }
    }
}
exports.EditorialPublishing1796515800000 = EditorialPublishing1796515800000;
//# sourceMappingURL=1796515800000-EditorialPublishing.js.map