import { IsInt, IsNotEmpty } from 'class-validator';

export class UploadDocumentDto {
  @IsInt()
  @IsNotEmpty()
  id_cours: number;
}