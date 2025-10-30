// src/modules/users/trainer/dto/register-trainer.dto.ts
import { 
  IsEmail, 
  IsNotEmpty, 
  IsString, 
  IsNumber, 
  IsIn,
  IsOptional,
  Min,
  MaxLength,
  MinLength,
  ValidateIf
} from 'class-validator';
import { Type } from 'class-transformer';

export class RegisterTrainerDto {
  @IsEmail({}, { message: 'Email invalide' })
  @IsNotEmpty({ message: 'Email est requis' })
  email: string;

  @IsNotEmpty({ message: 'Le prénom est requis' })
  @IsString({ message: 'Le prénom doit être une chaîne de caractères' })
  @MinLength(3, { message: 'Le prénom doit contenir au moins 3 caractères' })
  @MaxLength(100, { message: 'Le prénom est trop long' })
  firstName: string;

  @IsNotEmpty({ message: 'Le nom est requis' })
  @IsString({ message: 'Le nom doit être une chaîne de caractères' })
  @MinLength(3, { message: 'Le nom doit contenir au moins 3 caractères' })
  @MaxLength(100, { message: 'Le nom est trop long' })
  lastName: string;

  @IsNotEmpty({ message: 'Le username est requis' })
  @IsString()
  @MinLength(3, { message: 'Le username doit contenir au moins 3 caractères' })
  @MaxLength(50, { message: 'Le username est trop long' })
  username: string;

  @IsNotEmpty({ message: 'Le mot de passe est requis' })
  @IsString()
  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' })
  password: string;

  @IsNotEmpty({ message: 'La ville est requise' })
  @IsString()
  ville: string;

  @IsNotEmpty({ message: 'La spécialité principale est requise' })
  @IsString()
  specialitePrincipale: string;

  // autreSpecialite est requis SEULEMENT si specialitePrincipale === 'Autre'
  @ValidateIf(o => o.specialitePrincipale === 'Autre')
  @IsNotEmpty({ message: 'La spécialité personnalisée est requise quand vous choisissez "Autre"' })
  @IsString()
  autreSpecialite?: string;

  @IsOptional()
  @IsString({ each: true })
  autresSpecialites?: string[];

  @IsNotEmpty({ message: 'Les années d\'expérience sont requises' })
  @Type(() => Number)
  @IsNumber({}, { message: 'Les années d\'expérience doivent être un nombre' })
  @Min(0, { message: 'Les années d\'expérience ne peuvent pas être négatives' })
  anneesExperience: number;

  @IsNotEmpty({ message: 'La biographie est requise' })
  @IsString()
  @MinLength(10, { message: 'La biographie doit contenir au moins 10 caractères' })
  @MaxLength(1000, { message: 'La biographie est trop longue' })
  biographie: string;

  @IsNotEmpty({ message: 'Le type de formateur est requis' })
  @IsString()
  typeFormateur: string;

  @IsOptional()
  @IsString()
  facebook?: string;

  @IsOptional()
  @IsString()
  instagram?: string;

  @IsNotEmpty({ message: 'Le jour du meeting est requis' })
  @IsIn(['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'], {
    message: 'Jour de meeting invalide'
  })
  jourMeeting: string;

  @IsNotEmpty({ message: 'L\'heure du meeting est requise' })
  @IsString()
  heureMeeting: string;

  @IsNotEmpty({ message: 'Le type de meeting est requis' })
  @IsIn(['videoconference', 'presentiel'], {
    message: 'Type de meeting invalide (doit être "videoconference" ou "presentiel")'
  })
  typeMeeting: string;
}