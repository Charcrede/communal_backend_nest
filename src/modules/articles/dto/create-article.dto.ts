import { Transform } from "class-transformer";
import { IsDateString, IsIn, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export const articleStatuses = ['draft', 'published', 'scheduled'] as const;
export type ArticleStatus = typeof articleStatuses[number];

export class CreateArticleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  head?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @Transform(({ value }) => value === "" ? null : value)
  @IsUUID()
  rubric_id?: string | null;

  @IsOptional()
  @IsIn(articleStatuses)
  status?: ArticleStatus;

  @IsOptional()
  @IsDateString({ strict: true })
  publish_at?: string | null;
}
