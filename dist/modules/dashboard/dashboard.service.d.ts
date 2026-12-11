import { RubricViews } from '../articles/entities/rubric-views.entity';
import { Repository } from 'typeorm';
import { Rubric } from '../rubrics/entities/rubric.entity';
import { Article } from '../articles/entities/article.entity';
import { Media } from '../media/entities/media.entity';
import { Admin } from '../admins/entities/admin.entity';
export declare class DashboardService {
    private readonly rubricRepository;
    private readonly articleRepository;
    private readonly mediaRepository;
    private readonly adminRepository;
    private readonly viewsRepository;
    constructor(rubricRepository: Repository<Rubric>, articleRepository: Repository<Article>, mediaRepository: Repository<Media>, adminRepository: Repository<Admin>, viewsRepository: Repository<RubricViews>);
    getRubricAnalytics(): Promise<{
        periods: {
            today: string;
            week: string;
            month: string;
            year: string;
        };
        timeline: {
            day: string;
            rubricId: string;
            views: number;
        }[];
        rubrics: {
            id: string;
            name: string;
            articles: number;
            views: {
                week: number;
                month: number;
                year: number;
            };
        }[];
    }>;
    getSuperDashboard(): Promise<{
        overview: {
            counts: ({
                title: string;
                value: number;
                change: string;
                icon: string;
                color: string;
                trend?: undefined;
            } | {
                title: string;
                value: number;
                change: string;
                trend: string;
                icon: string;
                color: string;
            })[];
            lasts: {
                title: string;
                type: string;
                action: string;
                time: Date;
            }[];
        };
    }>;
    getAdminDashboard(adminId: string): Promise<{
        overview: {
            counts: {
                title: string;
                value: number;
                change: string;
                trend: string;
                icon: string;
                color: string;
            }[];
            recent: {
                title: string;
                type: string;
                action: string;
                time: Date;
            }[];
        };
    }>;
}
