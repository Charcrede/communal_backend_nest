import { ArrayMaxSize, ArrayUnique, IsArray, IsUUID } from 'class-validator';

export class HomeSelectionDto {
  @IsArray()
  @ArrayMaxSize(5)
  @ArrayUnique()
  @IsUUID('all', { each: true })
  article_ids: string[];
}
