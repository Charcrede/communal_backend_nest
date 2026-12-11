"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ArticlesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArticlesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const editorial_calendar_1 = require("../../common/utils/editorial-calendar");
const rubrics_service_1 = require("../rubrics/rubrics.service");
const media_service_1 = require("../media/media.service");
const media_entity_1 = require("../media/entities/media.entity");
const article_entity_1 = require("./entities/article.entity");
const rubric_views_entity_1 = require("./entities/rubric-views.entity");
const home_selection_entity_1 = require("./entities/home-selection.entity");
const publication_1 = require("./publication");
let ArticlesService = ArticlesService_1 = class ArticlesService {
    constructor(articlesRepository, mediaRepository, mediaService, rubricsService, viewsRepository, homeRepository) {
        this.articlesRepository = articlesRepository;
        this.mediaRepository = mediaRepository;
        this.mediaService = mediaService;
        this.rubricsService = rubricsService;
        this.viewsRepository = viewsRepository;
        this.homeRepository = homeRepository;
        this.logger = new common_1.Logger(ArticlesService_1.name);
    }
    articleQuery() {
        return this.articlesRepository.createQueryBuilder('article')
            .leftJoinAndSelect('article.rubric', 'rubric')
            .leftJoin('article.creator', 'creator')
            .addSelect(['creator.id', 'creator.name'])
            .leftJoinAndSelect('article.media', 'media');
    }
    publicQuery() {
        return this.articleQuery().where((0, publication_1.publicArticleSql)('article'), { publicationNow: new Date() });
    }
    async publication(input, previous) {
        const status = input.status ?? previous?.status ?? 'published';
        const title = (input.title ?? previous?.title ?? '').trim();
        const head = (input.head ?? previous?.head ?? '').trim();
        const content = input.content ?? previous?.content ?? '';
        const rubric_id = input.rubric_id === undefined ? previous?.rubric_id ?? null : input.rubric_id;
        if (!title)
            throw new common_1.BadRequestException('Indiquez un titre.');
        if (rubric_id)
            await this.rubricsService.findOne(rubric_id);
        if (status === 'draft')
            return { status, title, head, content, rubric_id, publish_at: null };
        if (!rubric_id || !head || !content.replace(/<[^>]*>|&nbsp;|&#160;/gi, '').trim()) {
            throw new common_1.BadRequestException('Une rubrique, un chapô et du texte sont nécessaires pour publier.');
        }
        const now = new Date();
        if (status === 'published') {
            const alreadyPublic = previous?.status === 'published'
                || (previous?.status === 'scheduled' && previous.publish_at && previous.publish_at <= now);
            return { status, title, head, content, rubric_id, publish_at: alreadyPublic ? previous.publish_at : now };
        }
        const publish_at = input.publish_at ? new Date(input.publish_at) : previous?.publish_at;
        if (!publish_at || Number.isNaN(publish_at.getTime()) || publish_at <= now) {
            throw new common_1.BadRequestException('Choisissez une date de publication dans le futur.');
        }
        return { status, title, head, content, rubric_id, publish_at };
    }
    async create(input, createdBy) {
        const fields = await this.publication(input);
        return this.articlesRepository.save(this.articlesRepository.create({ ...fields, created_by: createdBy }));
    }
    async findAll(query, editorId) {
        const { page = 1, per_page = 10, rubric, rubric_id, exclude_rubric, exclude_rubric_id, search } = query;
        const builder = editorId ? this.articleQuery()
            .where(`(${(0, publication_1.publicArticleSql)('article')} OR article.created_by = :editorId)`, { editorId, publicationNow: new Date() })
            : this.publicQuery();
        if (rubric_id)
            builder.andWhere('article.rubric_id = :rubric_id', { rubric_id });
        else if (rubric)
            builder.andWhere('rubric.slug = :rubric', { rubric });
        if (exclude_rubric_id)
            builder.andWhere('article.rubric_id != :exclude_rubric_id', { exclude_rubric_id });
        else if (exclude_rubric)
            builder.andWhere('rubric.slug != :exclude_rubric', { exclude_rubric });
        if (search?.trim()) {
            builder.andWhere('(LOWER(article.title) LIKE :pattern OR LOWER(article.content) LIKE :pattern)', {
                pattern: '%' + search.trim().toLowerCase() + '%',
            });
        }
        builder.addSelect('COALESCE(article.publish_at, article.created_at)', 'publication_order')
            .orderBy(editorId ? 'article.updated_at' : 'publication_order', 'DESC')
            .addOrderBy('article.id', 'DESC');
        const [data, total] = await builder.skip((page - 1) * per_page).take(per_page).getManyAndCount();
        const media = editorId ? [] : await this.mediaRepository.find({
            where: { article_id: (0, typeorm_2.IsNull)(), ...(rubric_id ? { rubric_id } : rubric ? { rubric: { slug: rubric } } : {}) },
            relations: ['rubric'],
            order: { created_at: 'DESC' },
        });
        return { data, media, total, page, per_page, total_pages: Math.ceil(total / per_page) };
    }
    async search(search, page, per_page) {
        const { media, ...paginated } = await this.findAll({ search, page, per_page });
        return paginated;
    }
    async findByRubric(slug) {
        const rubric = await this.rubricsService.findOneBySlug(slug);
        const [articles, media] = await Promise.all([
            this.publicQuery().andWhere('article.rubric_id = :id', { id: rubric.id })
                .orderBy('COALESCE(article.publish_at, article.created_at)', 'DESC').getMany(),
            this.mediaRepository.find({ where: { rubric_id: rubric.id, article_id: (0, typeorm_2.IsNull)() }, order: { created_at: 'DESC' } }),
        ]);
        return { articles, media };
    }
    async findOne(id, publicOnly = false) {
        const article = await (publicOnly ? this.publicQuery() : this.articleQuery())
            .andWhere('article.id = :id', { id }).getOne();
        if (!article)
            throw new common_1.NotFoundException('Article introuvable.');
        return article;
    }
    async getSitemapIndex(page, newsOnly) {
        const limit = 1000;
        const builder = this.articlesRepository.createQueryBuilder('article')
            .leftJoin('article.rubric', 'rubric')
            .where((0, publication_1.publicArticleSql)('article'), { publicationNow: new Date() })
            .select(['article.id', 'article.title', 'article.created_at', 'article.updated_at', 'article.publish_at']);
        if (newsOnly) {
            builder.andWhere('COALESCE(article.publish_at, article.created_at) >= :recent', {
                recent: new Date(Date.now() - 48 * 60 * 60 * 1000),
            }).andWhere('(rubric.slug IS NULL OR rubric.slug <> :sponsored)', { sponsored: 'publi-reportage' })
                .orderBy('COALESCE(article.publish_at, article.created_at)', 'DESC');
        }
        builder.addOrderBy('article.id', 'ASC');
        const [data, total] = await builder.offset((page - 1) * limit).limit(limit).getManyAndCount();
        return { data, total_pages: Math.ceil(total / limit) };
    }
    findPublicByTitle(title) {
        if (!title)
            return null;
        return this.publicQuery().andWhere('article.title = :title', { title })
            .orderBy('COALESCE(article.publish_at, article.created_at)', 'DESC').getOne();
    }
    async trackPublicView(id) {
        const article = await this.findOne(id, true);
        await this.recordView(article.rubric_id);
    }
    async readByTitle(title) {
        const article = await this.findPublicByTitle(title);
        if (article)
            await this.recordView(article.rubric_id);
        return article;
    }
    async recordView(rubricId) {
        if (!rubricId)
            return;
        try {
            const dialect = this.viewsRepository.manager.connection.options.type;
            const increment = dialect === 'mysql'
                ? 'ON DUPLICATE KEY UPDATE views = views + 1'
                : 'ON CONFLICT (view_day, rubric_id) DO UPDATE SET views = rubric_views.views + 1';
            await this.viewsRepository.query('INSERT INTO rubric_views (view_day, rubric_id, views) VALUES (?, ?, 1) ' + increment, [(0, editorial_calendar_1.editorialPeriods)().today, rubricId]);
        }
        catch {
            this.logger.warn('Impossible d’enregistrer la vue de l’article.');
        }
    }
    async update(id, input, userId) {
        const article = await this.findOne(id);
        if (article.created_by !== userId) {
            throw new common_1.ForbiddenException('Vous pouvez seulement modifier vos propres articles.');
        }
        const fields = await this.publication(input, article);
        await this.articlesRepository.update(id, fields);
        return this.findOne(id);
    }
    async remove(id, userId) {
        const article = await this.findOne(id);
        if (article.created_by !== userId) {
            throw new common_1.ForbiddenException('Vous pouvez seulement supprimer vos propres articles.');
        }
        await this.mediaService.removeByArticleId(article.id);
        const result = await this.articlesRepository.delete(id);
        if (!result.affected)
            throw new common_1.NotFoundException('Article introuvable.');
    }
    async getHomeSelection() {
        const selection = await this.homeRepository.findOneBy({ id: 'home' });
        const ids = selection?.article_ids ?? [];
        if (!ids.length)
            return [];
        const articles = await this.publicQuery().andWhere('article.id IN (:...ids)', { ids }).getMany();
        const byId = new Map(articles.map(article => [article.id, article]));
        return ids.flatMap(id => byId.has(id) ? [byId.get(id)] : []);
    }
    async saveHomeSelection(ids) {
        if (ids.length) {
            const count = await this.articlesRepository.createQueryBuilder('article')
                .where((0, publication_1.publicArticleSql)('article'), { publicationNow: new Date() })
                .andWhere({ id: (0, typeorm_2.In)(ids) }).getCount();
            if (count !== ids.length)
                throw new common_1.BadRequestException('La une accepte uniquement des articles déjà publiés.');
        }
        await this.homeRepository.upsert({ id: 'home', article_ids: ids }, ['id']);
        return this.getHomeSelection();
    }
};
exports.ArticlesService = ArticlesService;
exports.ArticlesService = ArticlesService = ArticlesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(article_entity_1.Article)),
    __param(1, (0, typeorm_1.InjectRepository)(media_entity_1.Media)),
    __param(4, (0, typeorm_1.InjectRepository)(rubric_views_entity_1.RubricViews)),
    __param(5, (0, typeorm_1.InjectRepository)(home_selection_entity_1.HomeSelection)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        media_service_1.MediaService,
        rubrics_service_1.RubricsService,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ArticlesService);
//# sourceMappingURL=articles.service.js.map