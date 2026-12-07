import { publicArticleSql } from '../articles/publication';
import { RubricViews } from '../articles/entities/rubric-views.entity';
import { editorialPeriods } from '@/common/utils/editorial-calendar';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rubric } from '../rubrics/entities/rubric.entity';
import { Article } from '../articles/entities/article.entity';
import { Media, MediaType } from '../media/entities/media.entity';
import { Admin, AdminRole } from '../admins/entities/admin.entity';
import { Between, MoreThanOrEqual, LessThan, Not, IsNull } from 'typeorm';
import { subWeeks, startOfWeek, endOfWeek } from 'date-fns';
import { last } from 'rxjs';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Rubric)
    private readonly rubricRepository: Repository<Rubric>,
    @InjectRepository(Article)
    private readonly articleRepository: Repository<Article>,
    @InjectRepository(Media)
    private readonly mediaRepository: Repository<Media>,
    @InjectRepository(Admin)
    private readonly adminRepository: Repository<Admin>,
    @InjectRepository(RubricViews)
    private readonly viewsRepository: Repository<RubricViews>,
  ) { }

  async getRubricAnalytics() {
    const periods = editorialPeriods();
    const since = [periods.week, periods.month, periods.year].sort()[0];

    const [articleCounts, viewCounts, dailyViews] = await Promise.all([
      this.rubricRepository.createQueryBuilder('rubric')
        .leftJoin('rubric.articles', 'article', publicArticleSql('article'), { publicationNow: new Date() })
        .select('rubric.id', 'id')
        .addSelect('rubric.name', 'name')
        .addSelect('COUNT(article.id)', 'articles')
        .groupBy('rubric.id')
        .addGroupBy('rubric.name')
        .getRawMany<{ id: string; name: string; articles: string | number }>(),
      this.viewsRepository.createQueryBuilder('daily')
        .select('daily.rubric_id', 'id')
        .addSelect('SUM(CASE WHEN daily.view_day >= :week THEN daily.views ELSE 0 END)', 'week')
        .addSelect('SUM(CASE WHEN daily.view_day >= :month THEN daily.views ELSE 0 END)', 'month')
        .addSelect('SUM(CASE WHEN daily.view_day >= :year THEN daily.views ELSE 0 END)', 'year')
        .where('daily.view_day BETWEEN :since AND :today', { since, ...periods })
        .groupBy('daily.rubric_id')
        .getRawMany<{ id: string; week: string | number; month: string | number; year: string | number }>(),
      this.viewsRepository.find({
        select: ['view_day', 'rubric_id', 'views'],
        where: { view_day: Between(since, periods.today) },
      }),
    ]);

    const viewsByRubric = new Map(viewCounts.map(row => [row.id, row]));
    return {
      periods,
      timeline: dailyViews.map(row => ({ day: row.view_day, rubricId: row.rubric_id, views: row.views })),
      rubrics: articleCounts.map(rubric => {
        const views = viewsByRubric.get(rubric.id);
        return {
          id: rubric.id,
          name: rubric.name,
          articles: Number(rubric.articles),
          views: {
            week: Number(views?.week ?? 0),
            month: Number(views?.month ?? 0),
            year: Number(views?.year ?? 0),
          },
        };
      }),
    };
  }

  // 🟩 Vue du super admin : statistiques globales + derniers ajouts

  async getSuperDashboard() {
    const now = new Date();
    const startOfThisWeek = startOfWeek(now, { weekStartsOn: 1 }); // lundi
    const startOfLastWeek = subWeeks(startOfThisWeek, 1);
    const endOfLastWeek = endOfWeek(startOfLastWeek, { weekStartsOn: 1 });

    // === TOTALS ===
    const [rubricsCount, articlesCount, mediasCount, adminsCount] = await Promise.all([
      this.rubricRepository.count(),
      this.articleRepository.count(),
      this.mediaRepository.count({
        where: [
          { article_id: Not(IsNull()) },
          { article_id: IsNull(), rubric_id: Not(IsNull()), type: MediaType.VIDEO }
        ]
      }),
      this.adminRepository.count(),
    ]);

    // === LAST CREATED ===
    const [lastRubric, lastArticle, lastMedia, lastAdmin] = await Promise.all([
      this.rubricRepository.findOne({
        where: {},
        order: { created_at: 'DESC' },
        select: ['id', 'name', 'created_at'],
      }),
      this.articleRepository.findOne({
        where: {},
        order: { created_at: 'DESC' },
        select: ['id', 'title', 'created_at'],
      }),
      this.mediaRepository.findOne({
        where: [
          { article_id: Not(IsNull()) },
          { article_id: IsNull(), rubric_id: Not(IsNull()), type: MediaType.VIDEO }
        ],
        order: { created_at: 'DESC' },
        select: ['id', 'description', 'url', 'created_at'],
      }),
      this.adminRepository.findOne({
        where: {},
        order: { created_at: 'DESC' },
        select: ['id', 'name', 'created_at'],
      }),
    ]);

    // === WEEKLY COUNTS ===
    const [
      articlesThisWeek,
      articlesLastWeek,
      mediasThisWeek,
      mediasLastWeek,
      super_admins,
      admins,
    ] = await Promise.all([
      this.articleRepository.count({ where: { created_at: MoreThanOrEqual(startOfThisWeek) } }),
      this.articleRepository.count({ where: { created_at: Between(startOfLastWeek, endOfLastWeek) } }),
      this.mediaRepository.count({
        where: [
          { created_at: MoreThanOrEqual(startOfThisWeek), article_id: Not(IsNull()) },
          { created_at: MoreThanOrEqual(startOfThisWeek), article_id: IsNull(), rubric_id: Not(IsNull()), type: MediaType.VIDEO }
        ]
      }),
      this.mediaRepository.count({
        where: [
          { created_at: Between(startOfLastWeek, endOfLastWeek), article_id: Not(IsNull()) },
          { created_at: Between(startOfLastWeek, endOfLastWeek), article_id: IsNull(), rubric_id: Not(IsNull()), type: MediaType.VIDEO }
        ]
      }),
      this.adminRepository.count({ where: { role: AdminRole.SUPER_ADMIN } }),
      this.adminRepository.count({ where: { role: AdminRole.ADMIN } }),
    ]);

    // === TRENDS ===
    const getTrend = (thisWeek: number, lastWeek: number) => {
      if (thisWeek > lastWeek) return 'increase';
      if (thisWeek < lastWeek) return 'decrease';
      return 'same';
    };

    const articlesTrend = getTrend(articlesThisWeek, articlesLastWeek);
    const mediasTrend = getTrend(mediasThisWeek, mediasLastWeek);

    // === RESULT ===
    return {
      overview: {
        counts: [
          {
            title: "Rubriques",
            value: rubricsCount,
            change: "Complet",
            icon: 'FolderOpen',
            color: "text-blue-600 bg-blue-100",
          },
          {
            title: "Articles",
            value: articlesCount,
            change:
              articlesTrend === 'increase'
                ? `+${articlesThisWeek - articlesLastWeek} cette semaine`
                : articlesTrend === 'decrease'
                  ? `-${articlesLastWeek - articlesThisWeek} cette semaine`
                  : "Stable",
            trend: articlesTrend,
            icon: 'FileText',
            color: "text-green-600 bg-green-100",
          },
          {
            title: "Médias",
            value: mediasCount,
            change:
              mediasTrend === 'increase'
                ? `+${mediasThisWeek - mediasLastWeek} cette semaine`
                : mediasTrend === 'decrease'
                  ? `-${mediasLastWeek - mediasThisWeek} cette semaine`
                  : "Stable",
            trend: mediasTrend,
            icon: 'Image',
            color: "text-purple-600 bg-purple-100",
          },
          {
            title: "Administrateurs",
            value: adminsCount,
            change: `${super_admins} super admin / ${admins} admin`,
            trend: 'same',
            icon: 'Users',
            color: "text-orange-600 bg-orange-100",
          },
        ],
        lasts: [
          {
            title: lastArticle ? lastArticle.title : "Aucun article",
            type: "article",
            action: "Article créé",
            time: lastArticle ? lastArticle.created_at : null,
          },
          {
            title: lastRubric ? lastRubric.name : "Aucune rubrique",
            type: "rubric",
            action: "Rubrique créée",
            time: lastRubric ? lastRubric.created_at : null,
          },
          {
            title: lastMedia ? lastMedia.description : "Aucun média",
            type: "media",
            action: "Média créé",
            time: lastMedia ? lastMedia.created_at : null,
          },
          {
            title: lastAdmin ? lastAdmin.name : "Aucun administrateur",
            type: "admin",
            action: "Administrateur créé",
            time: lastAdmin ? lastAdmin.created_at : null,
          },
        ],
      },
    };
  }



  async getAdminDashboard(adminId: string) {
  const now = new Date();
  const startOfThisWeek = startOfWeek(now, { weekStartsOn: 1 });
  const startOfLastWeek = subWeeks(startOfThisWeek, 1);
  const endOfLastWeek = endOfWeek(startOfLastWeek, { weekStartsOn: 1 });

  // === COUNTS ===
  const [articlesCount, mediasCount] = await Promise.all([
    this.articleRepository.count({ where: { creator: { id: adminId } } }),
    this.mediaRepository.count({
      where: [
        { creator: { id: adminId }, article_id: Not(IsNull()) },
        { creator: { id: adminId }, article_id: IsNull(), rubric_id: Not(IsNull()), type: MediaType.VIDEO }
      ]
    }),
  ]);

  // === WEEKLY COUNTS ===
  const [articlesThisWeek, articlesLastWeek, mediasThisWeek, mediasLastWeek] = await Promise.all([
    this.articleRepository.count({
      where: {
        creator: { id: adminId },
        created_at: MoreThanOrEqual(startOfThisWeek),
      },
    }),
    this.articleRepository.count({
      where: {
        creator: { id: adminId },
        created_at: Between(startOfLastWeek, endOfLastWeek),
      },
    }),
    this.mediaRepository.count({
      where: [
        { creator: { id: adminId }, created_at: MoreThanOrEqual(startOfThisWeek), article_id: Not(IsNull()) },
        { creator: { id: adminId }, created_at: MoreThanOrEqual(startOfThisWeek), article_id: IsNull(), rubric_id: Not(IsNull()), type: MediaType.VIDEO }
      ]
    }),
    this.mediaRepository.count({
      where: [
        { creator: { id: adminId }, created_at: Between(startOfLastWeek, endOfLastWeek), article_id: Not(IsNull()) },
        { creator: { id: adminId }, created_at: Between(startOfLastWeek, endOfLastWeek), article_id: IsNull(), rubric_id: Not(IsNull()), type: MediaType.VIDEO }
      ]
    }),
  ]);

  const getTrend = (thisWeek: number, lastWeek: number) => {
    if (thisWeek > lastWeek) return 'increase';
    if (thisWeek < lastWeek) return 'decrease';
    return 'same';
  };

  const articlesTrend = getTrend(articlesThisWeek, articlesLastWeek);
  const mediasTrend = getTrend(mediasThisWeek, mediasLastWeek);

  // === RECENT ACTIONS ===
  const recentArticles = await this.articleRepository.find({
    where: { creator: { id: adminId } },
    order: { created_at: 'DESC' },
    take: 3,
    select: ['id', 'title', 'created_at'],
  });

  const recentMedias = await this.mediaRepository.find({
    where: [
      { creator: { id: adminId }, article_id: Not(IsNull()) },
      { creator: { id: adminId }, article_id: IsNull(), rubric_id: Not(IsNull()), type: MediaType.VIDEO }
    ],
    order: { created_at: 'DESC' },
    take: 3,
    select: ['id', 'description', 'url', 'created_at'],
  });

  // === RESULT ===
  return {
    overview: {
      counts: [
        {
          title: "Articles",
          value: articlesCount,
          change:
            articlesTrend === 'increase'
              ? `+${articlesThisWeek - articlesLastWeek} cette semaine`
              : articlesTrend === 'decrease'
              ? `-${articlesLastWeek - articlesThisWeek} cette semaine`
              : "Stable",
          trend: articlesTrend,
          icon: 'FileText',
          color: "text-green-600 bg-green-100",
        },
        {
          title: "Médias",
          value: mediasCount,
          change:
            mediasTrend === 'increase'
              ? `+${mediasThisWeek - mediasLastWeek} cette semaine`
              : mediasTrend === 'decrease'
              ? `-${mediasLastWeek - mediasThisWeek} cette semaine`
              : "Stable",
          trend: mediasTrend,
          icon: 'Image',
          color: "text-purple-600 bg-purple-100",
        },
      ],
      recent: [
        ...recentArticles.map(a => ({
          title: a.title,
          type: "article",
          action: "Article créé",
          time: a.created_at,
        })),
        ...recentMedias.map(m => ({
          title: m.description,
          type: "media",
          action: "Média ajouté",
          time: m.created_at,
        })),
      ],
    },
  };
}

}
