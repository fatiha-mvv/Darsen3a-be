// src/modules/ebook/dto/create-ebook.dto.ts
import {
  IsNotEmpty,
  IsString,
  IsNumberString,
  IsOptional,
  IsIn,
  IsNumber,
  Min,
} from 'class-validator';

export class CreateEbookDto {
  @IsNotEmpty({ message: "L'ID du formateur est requis" })
  @IsString()
  id_formateur: string;

  @IsNotEmpty({ message: "L'ID de la spécialité est requis" })
  @IsString()
  id_specialite: string;

  @IsNotEmpty({ message: 'Le titre est requis' })
  @IsString()
  titre_ebook: string;

  @IsNotEmpty({ message: 'La description est requise' })
  @IsString()
  description_ebook: string;

  @IsNotEmpty({ message: 'La langue est requise' })
  @IsIn(['fr', 'en', 'es', 'ar', 'de'], { message: 'Langue invalide' })
  langue_ebook: string;

  @IsOptional()
  @IsString()
  date_publication_ebook?: string;

  @IsNotEmpty({ message: 'Le nombre de pages est requis' })
  @IsNumberString({}, { message: 'Le nombre de pages doit être un nombre' })
  nombre_page_ebook: string;

  @IsNotEmpty({ message: 'Le format est requis' })
  @IsIn(['pdf', 'epub', 'mobi'], { message: 'Format invalide (pdf, epub, mobi)' })
  format_ebook: string;

  @IsOptional()
  @IsString()
  taille_ebook?: string;

  // === NOUVEAUX CHAMPS ===

  @IsNotEmpty({ message: 'Le type de l\'e-book est requis' })
  @IsIn(['gratuit', 'payant'], { message: 'Le type doit être "gratuit" ou "payant"' })
  type_ebook: string;

  @IsOptional()
  @IsNumber({}, { message: 'Le prix doit être un nombre' })
  @Min(0, { message: 'Le prix ne peut pas être négatif' })
  prix_ebook?: number;

  @IsNotEmpty({ message: 'Le niveau est requis' })
  @IsIn(['debutant', 'intermediaire', 'avance'], { message: 'Niveau invalide' })
  niveau_ebook: string;
}