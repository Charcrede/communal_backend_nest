import { BaseEntity } from '@/common/entities/base.entity';
export declare const adPlacements: readonly ["home-top", "home-feed", "rubric", "article-top", "article-end"];
export type AdPlacement = typeof adPlacements[number];
export declare class Advertisement extends BaseEntity {
    title: string;
    image_url: string;
    target_url: string;
    placements: AdPlacement[];
    starts_at: Date;
    ends_at: Date;
    enabled: boolean;
}
