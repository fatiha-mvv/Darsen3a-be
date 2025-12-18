import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsOptional,
  IsBoolean,
} from 'class-validator';

export class CreateNotificationDto {
  @IsNotEmpty({ message: "L'ID du compte est requis" })
  @IsNumber({}, { message: "L'ID du compte doit être un nombre" })
  id_compte: number;

  @IsNotEmpty({ message: 'Le contenu de la notification est requis' })
  @IsString()
  contenu: string;

  @IsOptional()
  @IsBoolean()
  est_lu?: boolean;
}

export class UpdateNotificationDto {
  @IsOptional()
  @IsString()
  contenu?: string;

  @IsOptional()
  @IsBoolean()
  est_lu?: boolean;
}

export class MarkAsReadDto {
  @IsNotEmpty({ message: "L'ID du compte est requis" })
  @IsNumber({}, { message: "L'ID du compte doit être un nombre" })
  id_compte: number;
}