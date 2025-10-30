import { IsEnum, IsOptional,IsNotEmpty, IsString } from 'class-validator';

export class ValidateTrainerDto {
  @IsEnum(['accept', 'reject'], { message: 'Action must be either accept or reject' })
  @IsNotEmpty({ message: 'Action is required' })
  action: 'accept' | 'reject';

  @IsOptional()
  @IsString({ message: 'Cause of refusal must be a string' })
  causeRefus?: string;
}