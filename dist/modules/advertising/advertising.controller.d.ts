import { Repository } from 'typeorm';
import { Advertisement, AdPlacement } from './advertisement.entity';
declare class AdvertisementInput {
    title: string;
    image_url: string;
    target_url: string;
    placements: AdPlacement[];
    starts_at: string;
    ends_at: string;
    enabled: boolean;
}
export declare class AdvertisingController {
    private readonly ads;
    constructor(ads: Repository<Advertisement>);
    active(): Promise<Advertisement[]>;
    list(): Promise<Advertisement[]>;
    create(input: AdvertisementInput): Promise<Advertisement>;
    update(id: string, input: AdvertisementInput): Promise<Advertisement>;
    private fields;
}
export {};
