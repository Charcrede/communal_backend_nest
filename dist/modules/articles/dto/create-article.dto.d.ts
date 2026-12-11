export declare const articleStatuses: readonly ["draft", "published", "scheduled"];
export type ArticleStatus = typeof articleStatuses[number];
export declare class CreateArticleDto {
    title: string;
    head?: string;
    content?: string;
    rubric_id?: string | null;
    status?: ArticleStatus;
    publish_at?: string | null;
}
