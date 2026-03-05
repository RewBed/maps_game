import { IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';

export class PlayerUpdateDto {
  @IsOptional()
  @IsString()
  @MaxLength(64)
  playerId?: string;

  @IsNumber()
  lat!: number;

  @IsNumber()
  lng!: number;

  @IsOptional()
  @IsNumber()
  heading?: number;

  @IsOptional()
  @IsNumber()
  speed?: number;

  @IsOptional()
  @IsNumber()
  timestamp?: number;
}
