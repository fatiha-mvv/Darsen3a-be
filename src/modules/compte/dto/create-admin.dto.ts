import { IsEmail, IsNotEmpty, IsOptional, MinLength } from 'class-validator';

export class CreateCompteDto {
  @IsNotEmpty({ message: 'Le username est obligatoire' })
  username: string;

  @IsEmail({}, { message: 'Email invalide' })
  email: string;

  @IsNotEmpty({ message: 'Le mot de passe est obligatoire' })
  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' })
  password: string;

  @IsNotEmpty({ message: 'Le type de compte est obligatoire' })
  type_compte: string; // admin | trainer | student

  @IsOptional()
  statut?: string;

  @IsOptional()
  avatar_url?: string;
}
