import { IsEnum, IsNotEmpty, IsOptional, IsString, IsInt } from 'class-validator';

export class ScheduleMeetingDto {
  @IsEnum(['videoconference', 'whatsapp'], { message: 'Type must be either videoconference or whatsapp' })
  @IsNotEmpty({ message: 'Type is required' })
  type: 'videoconference' | 'whatsapp';

  @IsNotEmpty({ message: 'Date is required' })
  @IsString({ message: 'Date must be a string' })
  date: string;

  @IsNotEmpty({ message: 'Time slot ID is required' })
  @IsInt({ message: 'Time slot ID must be an integer' })
  timeSlotId: number;

  @IsOptional()
  @IsString({ message: 'Zoom link must be a string' })
  zoomLink?: string;

  @IsOptional()
  @IsString({ message: 'WhatsApp details must be a string' })
  whatsappDetails?: string;
}