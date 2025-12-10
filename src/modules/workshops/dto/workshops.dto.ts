import { IsNotEmpty, IsInt, IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';

export class CreateWorkshopDto {
  @IsInt()
  @IsNotEmpty({ message: 'Le formateur est obligatoire' })
  id_formateur: number;

  @IsInt()
  @IsNotEmpty({ message: 'La spécialité est obligatoire' })
  id_specialite: number;

  @IsString()
  @IsNotEmpty({ message: 'Le titre est obligatoire' })
  titre_atelier: string;

  @IsString()
  @IsNotEmpty({ message: 'La description est obligatoire' })
  description_atelier: string;

  @IsNotEmpty({ message: 'La date de début est obligatoire' })
  date_debut_atelier: string;

  @IsNotEmpty({ message: 'La date de fin est obligatoire' })
  date_fin_atelier: string;

  @IsString()
  @IsNotEmpty({ message: "L'adresse est obligatoire" })
  adresse_atelier: string;

  @IsInt()
  @Min(1, { message: 'Le nombre de places doit être au moins 1' })
  @Max(100, { message: 'Le nombre de places ne peut pas dépasser 100' })
  @IsNotEmpty({ message: 'Le nombre de places est obligatoire' })
  nombre_place_max: number;

  @IsString()
  @IsNotEmpty({ message: 'Le niveau est obligatoire' })
  niveau_atelier: string;

  @IsNumber()
  @Min(0, { message: 'Le prix doit être positif' })
  @IsNotEmpty({ message: 'Le prix est obligatoire' })
  prix_atelier: number;

  @IsString()
  @IsNotEmpty({ message: "Le type d'atelier est obligatoire" })
  type_atelier: string;

  @IsOptional()
  image_url?: string;

  @IsOptional()
  date_creation_atelier?: string;
}

export class UpdateWorkshopDto {
  @IsInt()
  @IsOptional()
  id_specialite?: number;

  @IsString()
  @IsOptional()
  titre_atelier?: string;

  @IsString()
  @IsOptional()
  description_atelier?: string;

  @IsOptional()
  date_debut_atelier?: string;

  @IsOptional()
  date_fin_atelier?: string;

  @IsString()
  @IsOptional()
  adresse_atelier?: string;

  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  nombre_place_max?: number;

  @IsString()
  @IsOptional()
  niveau_atelier?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  prix_atelier?: number;

  @IsString()
  @IsOptional()
  type_atelier?: string;

  @IsOptional()
  image_url?: string;
}

// ✅ NOUVEAU DTO pour l'inscription à un atelier
export class EnrollWorkshopDto {
  @IsInt()
  @IsNotEmpty({ message: 'L\'ID de l\'atelier est obligatoire' })
  id_atelier: number;
}