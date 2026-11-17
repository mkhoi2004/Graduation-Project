import { IsArray, IsOptional, IsString } from 'class-validator';

export class ChatMessageItemDto {
  @IsString()
  role!: 'user' | 'assistant' | 'system';

  @IsString()
  content!: string;
}

export class ChatConsultationDto {
  @IsString()
  message!: string;

  @IsOptional()
  @IsArray()
  history?: ChatMessageItemDto[];
}
