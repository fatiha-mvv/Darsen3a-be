import { IsInt, IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateLessonDto {
  @Transform(({ value }) => parseInt(value)) // ✅ Convertir la string en number
  @IsInt()
  @IsNotEmpty()
  id_cours: number;

  @IsString()
  @IsNotEmpty()
  titre_video: string;

  // ❌ RETIRER url_video - il sera généré par le backend après l'upload
  
  @IsString()
  @IsOptional()
  duree_video?: string;

  @IsString()
  @IsOptional()
  description_video?: string;
}