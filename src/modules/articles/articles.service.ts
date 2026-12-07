import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { editorialPeriods } from '@/common/utils/editorial-calendar';
import { RubricsService } from '../rubrics/rubrics.service';
import { MediaService } from '../media/media.service';
import { Media } from '../media/entities/media.entity';
import { Article } from './entities/article.entity';
import { RubricViews } from './entities/rubric-views.entity';
import { HomeSelection } from './entities/home-selection.entity';
import { ArticleQueryDto } from './dto/article-query.dto';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { publicArticleSql } from './publication';

@Injectable()
export class ArticlesService {
  private readonly logger = new Logger(ArticlesService.name);

  constructor(
    @InjectRepository(Article) private readonly articlesRepository: Repository<Article>,
    @InjectRepository(Media) private readonly mediaRepository: Repository<Media>,
    private readonly mediaService: MediaService,
    private readonly rubricsService: RubricsService,
    @InjectRepository(RubricViews) private readonly viewsRepository: Repository<RubricViews>,
    @InjectRepository(HomeSelection) private readonly homeRepository: Repository<HomeSelection>,
  ) {}

  private articleQuery() {
    return this.articlesRepository.createQueryBuilder('article')
      .leftJoinAndSelect('article.rubric', 'rubric')
      .leftJoin('article.creator', 'creator')
      .addSelect(['creator.id', 'creator.name'])
      .leftJoinAndSelect('article.media', 'media');
  }

  private publicQuery() {
    return this.articleQuery().where(publicArticleSql('article'), { publicationNow: new Date() });
  }

  private async publication(input: CreateArticleDto | UpdateArticleDto, previous?: Article) {
    const status = input.status ?? previous?.status ?? 'published';
    const title = (input.title ?? previous?.title ?? '').trim();
    const head = (input.head ?? previous?.head ?? '').trim();
    const content = input.content ?? previous?.content ?? '';
    const rubric_id = input.rubric_id === undefined ? previous?.rubric_id ?? null : input.rubric_id;
    if (!title) throw new BadRequestException('Indiquez un titre.');
    if (rubric_id) await this.rubricsService.findOne(rubric_id);

    if (status === 'draft') return { status, title, head, content, rubric_id, publish_at: null };

    if (!rubric_id || !head || !content.replace(/<[^>]*>|&nbsp;|&#160;/gi, '').trim()) {
      throw new BadRequestException('Une rubrique, un chapô et du texte sont nécessaires pour publier.');
    }

    const now = new Date();
    if (status === 'published') {
      const alreadyPublic = previous?.status === 'published'
        || (previous?.status === 'scheduled' && previous.publish_at && previous.publish_at <= now);
      return { status, title, head, content, rubric_id, publish_at: alreadyPublic ? previous.publish_at : now };
    }

    const publish_at = input.publish_at ? new Date(input.publish_at) : previous?.publish_at;
    if (!publish_at || Number.isNaN(publish_at.getTime()) || publish_at <= now) {
      throw new BadRequestException('Choisissez une date de publication dans le futur.');
    }
    return { status, title, head, content, rubric_id, publish_at };
  }

  async create(input: CreateArticleDto, createdBy: string) {
    const fields = await this.publication(input);
    return this.articlesRepository.save(this.articlesRepository.create({ ...fields, created_by: createdBy }));
  }

  async findAll(query: ArticleQueryDto, editorId?: string) {
    const { page = 1, per_page = 10, rubric, rubric_id, exclude_rubric, exclude_rubric_id, search } = query;
    const builder = editorId ? this.articleQuery()
      .where(`(${publicArticleSql('article')} OR article.created_by = :editorId)`, { editorId, publicationNow: new Date() })
      : this.publicQuery();

    if (rubric_id) builder.andWhere('article.rubric_id = :rubric_id', { rubric_id });
    else if (rubric) builder.andWhere('rubric.slug = :rubric', { rubric });
    if (exclude_rubric_id) builder.andWhere('article.rubric_id != :exclude_rubric_id', { exclude_rubric_id });
    else if (exclude_rubric) builder.andWhere('rubric.slug != :exclude_rubric', { exclude_rubric });

    if (search?.trim()) {
      builder.andWhere('(LOWER(article.title) LIKE :pattern OR LOWER(article.content) LIKE :pattern)', {
        pattern: '%' + search.trim().toLowerCase() + '%',
      });
    }

    // TypeORM needs the sort key projected when paginating a query with joins.
    builder.addSelect('COALESCE(article.publish_at, article.created_at)', 'publication_order')
      .orderBy(editorId ? 'article.updated_at' : 'publication_order', 'DESC')
      .addOrderBy('article.id', 'DESC');
    const [data, total] = await builder.skip((page - 1) * per_page).take(per_page).getManyAndCount();

    const media = editorId ? [] : await this.mediaRepository.find({
      where: { article_id: IsNull(), ...(rubric_id ? { rubric_id } : rubric ? { rubric: { slug: rubric } } : {}) },
      relations: ['rubric'],
      order: { created_at: 'DESC' },
    });
    return { data, media, total, page, per_page, total_pages: Math.ceil(total / per_page) };
  }

  async search(search: string, page: number, per_page: number) {
    const { media, ...paginated } = await this.findAll({ search, page, per_page });
    return paginated;
  }

  async findByRubric(slug: string) {
    const rubric = await this.rubricsService.findOneBySlug(slug);
    const [articles, media] = await Promise.all([
      this.publicQuery().andWhere('article.rubric_id = :id', { id: rubric.id })
        .orderBy('COALESCE(article.publish_at, article.created_at)', 'DESC').getMany(),
      this.mediaRepository.find({ where: { rubric_id: rubric.id, article_id: IsNull() }, order: { created_at: 'DESC' } }),
    ]);
    return { articles, media };
  }

  async findOne(id: string, publicOnly = false) {
    const article = await (publicOnly ? this.publicQuery() : this.articleQuery())
      .andWhere('article.id = :id', { id }).getOne();
    if (!article) throw new NotFoundException('Article introuvable.');
    return article;
  }

  async getSitemapIndex(page: number, newsOnly: boolean) {
    const limit = 1000;
    const builder = this.articlesRepository.createQueryBuilder('article')
      .leftJoin('article.rubric', 'rubric')
      .where(publicArticleSql('article'), { publicationNow: new Date() })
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

  findPublicByTitle(title: string) {
    if (!title) return null;
    return this.publicQuery().andWhere('article.title = :title', { title })
      .orderBy('COALESCE(article.publish_at, article.created_at)', 'DESC').getOne();
  }

  async trackPublicView(id: string) {
    const article = await this.findOne(id, true);
    await this.recordView(article.rubric_id);
  }

  async readByTitle(title: string) {
    const article = await this.findPublicByTitle(title);
    if (article) await this.recordView(article.rubric_id);
    return article;
  }

  private async recordView(rubricId: string | null) {
    if (!rubricId) return;
    try {
      const dialect = this.viewsRepository.manager.connection.options.type;
      const increment = dialect === 'mysql'
        ? 'ON DUPLICATE KEY UPDATE views = views + 1'
        : 'ON CONFLICT (view_day, rubric_id) DO UPDATE SET views = rubric_views.views + 1';
      await this.viewsRepository.query(
        'INSERT INTO rubric_views (view_day, rubric_id, views) VALUES (?, ?, 1) ' + increment,
        [editorialPeriods().today, rubricId],
      );
    } catch {
      this.logger.warn('Impossible d’enregistrer la vue de l’article.');
    }
  }

  async update(id: string, input: UpdateArticleDto, userId: string) {
    const article = await this.findOne(id);
    if (article.created_by !== userId) {
      throw new ForbiddenException('Vous pouvez seulement modifier vos propres articles.');
    }
    const fields = await this.publication(input, article);
    await this.articlesRepository.update(id, fields);
    return this.findOne(id);
  }

  async remove(id: string, userId: string) {
    const article = await this.findOne(id);
    if (article.created_by !== userId) {
      throw new ForbiddenException('Vous pouvez seulement supprimer vos propres articles.');
    }
    await this.mediaService.removeByArticleId(article.id);
    const result = await this.articlesRepository.delete(id);
    if (!result.affected) throw new NotFoundException('Article introuvable.');
  }

  async getHomeSelection() {
    const selection = await this.homeRepository.findOneBy({ id: 'home' });
    const ids = selection?.article_ids ?? [];
    if (!ids.length) return [];
    const articles = await this.publicQuery().andWhere('article.id IN (:...ids)', { ids }).getMany();
    const byId = new Map(articles.map(article => [article.id, article]));
    return ids.flatMap(id => byId.has(id) ? [byId.get(id)!] : []);
  }

  async saveHomeSelection(ids: string[]) {
    if (ids.length) {
      const count = await this.articlesRepository.createQueryBuilder('article')
        .where(publicArticleSql('article'), { publicationNow: new Date() })
        .andWhere({ id: In(ids) }).getCount();
      if (count !== ids.length) throw new BadRequestException('La une accepte uniquement des articles déjà publiés.');
    }
    await this.homeRepository.upsert({ id: 'home', article_ids: ids }, ['id']);
    return this.getHomeSelection();
  }
}
