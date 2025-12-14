// src/modules/admin/profile_admin/dto/update-profile.dto.ts
import { IsEmail, IsOptional, IsString, MinLength, MaxLength } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Le nom doit contenir au moins 2 caractères' })
  nom?: string;

  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Le prénom doit contenir au moins 2 caractères' })
  prenom?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Email invalide' })
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Le username doit contenir au moins 3 caractères' })
  @MaxLength(30, { message: 'Le username ne peut pas dépasser 30 caractères' })
  username?: string;
}