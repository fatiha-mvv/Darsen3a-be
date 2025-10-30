import { IsNotEmpty, IsInt, IsString, IsNumber, IsOptional, Min, Max, IsIn } from 'class-validator';

export class CreateCourseDto {
  @IsInt()
  @IsNotEmpty({ message: 'Le formateur est obligatoire' })
  id_formateur: number;

  @IsInt()
  @IsNotEmpty({ message: 'La spécialité est obligatoire' })
  id_specialite: number;

  @IsString()
  @IsNotEmpty({ message: 'Le titre est obligatoire' })
  titre_cours: string;

  @IsString()
  @IsNotEmpty({ message: 'La description est obligatoire' })
  description_cours: string;

  @IsString()
  @IsNotEmpty({ message: 'Le niveau est obligatoire' })
  @IsIn(['Débutant', 'Intermediaire', 'Avancé'], { 
    message: 'Le niveau doit être Débutant, Intermediaire ou Avancé' 
  })
  niveau_cours: string;

  @IsNumber()
  @Min(0, { message: 'Le prix doit être positif' })
  @IsNotEmpty({ message: 'Le prix est obligatoire' })
  prix_cours: number;

  @IsString()
  @IsNotEmpty({ message: 'Le type de cours est obligatoire' })
  @IsIn(['gratuit', 'payant'], { 
    message: 'Le type de cours doit être gratuit ou payant' 
  })
  type_cours: string;

  @IsString()
  @IsNotEmpty({ message: 'La visibilité est obligatoire' })
  @IsIn(['public', 'private'], { 
    message: 'La visibilité doit être public ou private' 
  })
  visibilite_cours: string;

  @IsOptional()
  @IsString()
  miniature_cours?: string;

  @IsOptional()
  date_creation_cours?: string;
}



export class UpdateCourseDto {
  @IsInt()
  @IsOptional()
  id_specialite?: number;

  @IsString()
  @IsOptional()
  titre_cours?: string;

  @IsString()
  @IsOptional()
  description_cours?: string;

  @IsString()
  @IsOptional()
  @IsIn(['Débutant', 'Intermediaire', 'Avancé'], { 
    message: 'Le niveau doit être Débutant, Intermediaire ou Avancé' 
  })
  niveau_cours?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  prix_cours?: number;

  @IsString()
  @IsOptional()
  @IsIn(['gratuit', 'payant'], { 
    message: 'Le type de cours doit être gratuit ou payant' 
  })
  type_cours?: string;

  @IsString()
  @IsOptional()
  @IsIn(['public', 'private'], { 
    message: 'La visibilité doit être public ou private' 
  })
  visibilite_cours?: string;

  @IsOptional()
  @IsString()
  miniature_cours?: string;
}