import { IsEnum, IsInt, IsPositive } from 'class-validator';

export enum ContentType {
  COURS = 'COURS',
  ATELIER = 'ATELIER',
  EBOOK = 'EBOOK',
}

export class CreatePaymentDto {
  @IsInt()
  @IsPositive()
  studentId: number;

  @IsInt()
  @IsPositive()
  formateurId: number;

  @IsEnum(ContentType)
  contentType: ContentType;

  @IsInt()
  @IsPositive()
  contentId: number;

  @IsPositive()
  amount: number;
}