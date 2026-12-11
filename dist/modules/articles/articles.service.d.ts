import { Repository } from 'typeorm';
import { RubricsService } from '../rubrics/rubrics.service';
import { MediaService } from '../media/media.service';
import { Media } from '../media/entities/media.entity';
import { Article } from './entities/article.entity';
import { RubricViews } from './entities/rubric-views.entity';
import { HomeSelection } from './entities/home-selection.entity';
import { ArticleQueryDto } from './dto/article-query.dto';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
export declare class ArticlesService {
    private readonly articlesRepository;
    private readonly mediaRepository;
    private readonly mediaService;
    private readonly rubricsService;
    private readonly viewsRepository;
    private readonly homeRepository;
    private readonly logger;
    constructor(articlesRepository: Repository<Article>, mediaRepository: Repository<Media>, mediaService: MediaService, rubricsService: RubricsService, viewsRepository: Repository<RubricViews>, homeRepository: Repository<HomeSelection>);
    private articleQuery;
    private publicQuery;
    private publication;
    create(input: CreateArticleDto, createdBy: string): Promise<Article>;
    findAll(query: ArticleQueryDto, editorId?: string): Promise<{
        data: Article[];
        media: Media[];
        total: number;
        page: number;
        per_page: number;
        total_pages: number;
    }>;
    search(search: string, page: number, per_page: number): Promise<{
        data: Article[];
        total: number;
        page: number;
        per_page: number;
        total_pages: number;
    }>;
    findByRubric(slug: string): Promise<{
        articles: Article[];
        media: Media[];
    }>;
    findOne(id: string, publicOnly?: boolean): Promise<Article>;
    getSitemapIndex(page: number, newsOnly: boolean): Promise<{
        data: Article[];
        total_pages: number;
    }>;
    findPublicByTitle(title: string): Promise<Article>;
    trackPublicView(id: string): Promise<void>;
    readByTitle(title: string): Promise<Article>;
    private recordView;
    update(id: string, input: UpdateArticleDto, userId: string): Promise<Article>;
    remove(id: string, userId: string): Promise<void>;
    getHomeSelection(): Promise<Article[]>;
    saveHomeSelection(ids: string[]): Promise<Article[]>;
}
