import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateKnowledgeDto {
  @IsString()
  @IsNotEmpty()
  category!: string;

  @IsString()
  @IsNotEmpty()
  triggerKeywords!: string;

  @IsString()
  @IsNotEmpty()
  patientQuery!: string;

  @IsOptional()
  @IsString()
  followUpQuestion?: string;

  @IsOptional()
  @IsString()
  recommendedService?: string;

  @IsOptional()
  @IsString()
  estimatedPrice?: string;

  @IsString()
  @IsNotEmpty()
  clinicalAdvice!: string;

  @IsOptional()
  @IsString()
  urgencyLevel?: 'Thường' | 'Ưu tiên';
}
