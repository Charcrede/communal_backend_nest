import { HomeSelectionDto } from "./dto/home-selection.dto";
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { ArticleQueryDto } from './dto/article-query.dto';
import { MediaService } from '../media/media.service';
export declare class ArticlesController {
    private readonly articlesService;
    private readonly mediaService;
    private readonly logger;
    constructor(articlesService: ArticlesService, mediaService: MediaService);
    create(createArticleDto: CreateArticleDto, files: Express.Multer.File[], req: any): Promise<import("./entities/article.entity").Article>;
    private attachFiles;
    findAll(queryDto: ArticleQueryDto): Promise<{
        data: import("./entities/article.entity").Article[];
        media: import("../media/entities/media.entity").Media[];
        total: number;
        page: number;
        per_page: number;
        total_pages: number;
    }>;
    search(search: string, page?: number, per_page?: number): Promise<{
        data: import("./entities/article.entity").Article[];
        total: number;
        page: number;
        per_page: number;
        total_pages: number;
    }>;
    findByRubric(rubric: string): Promise<{
        articles: import("./entities/article.entity").Article[];
        media: import("../media/entities/media.entity").Media[];
    }>;
    findForEditor(query: ArticleQueryDto, req: any): Promise<{
        data: import("./entities/article.entity").Article[];
        media: import("../media/entities/media.entity").Media[];
        total: number;
        page: number;
        per_page: number;
        total_pages: number;
    }>;
    getHomeSelection(): Promise<import("./entities/article.entity").Article[]>;
    saveHomeSelection(selection: HomeSelectionDto): Promise<import("./entities/article.entity").Article[]>;
    sitemap(page: number): Promise<{
        data: import("./entities/article.entity").Article[];
        total_pages: number;
    }>;
    news(): Promise<{
        data: import("./entities/article.entity").Article[];
        total_pages: number;
    }>;
    resolveTitle(title: string): Promise<import("./entities/article.entity").Article>;
    recordView(id: string): Promise<void>;
    findByTitle(title: string): Promise<import("./entities/article.entity").Article>;
    findOne(id: string): Promise<import("./entities/article.entity").Article>;
    update(id: string, updateArticleDto: UpdateArticleDto, files: Express.Multer.File[], req: any): Promise<import("./entities/article.entity").Article>;
    remove(id: string, req: any): Promise<void>;
}
