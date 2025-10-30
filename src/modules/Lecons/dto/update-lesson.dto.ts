import { IsInt, IsString, IsOptional } from 'class-validator';

export class UpdateLessonDto {
  @IsInt()
  @IsOptional()
  id_cours?: number;

  @IsString()
  @IsOptional()
  titre_video?: string;

  @IsString()
  @IsOptional()
  duree_video?: string;

  @IsString()
  @IsOptional()
  description_video?: string;
}