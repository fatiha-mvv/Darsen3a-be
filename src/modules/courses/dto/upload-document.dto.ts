// src/courses/dto/upload-document.dto.ts
import { IsInt, IsNotEmpty } from 'class-validator';

export class UploadDocumentDto {
  @IsInt()
  @IsNotEmpty()
  id_cours: number;
}