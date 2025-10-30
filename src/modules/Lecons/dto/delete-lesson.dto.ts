import { IsInt, IsNotEmpty } from 'class-validator';

export class DeleteLessonDto {
  @IsInt()
  @IsNotEmpty()
  id_video: number;
}