import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export enum ClientRole {
  PLAYER = 'player',
  VIEWER = 'viewer',
}

export class RegisterClientDto {
  @IsEnum(ClientRole)
  role!: ClientRole;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  playerId?: string;
}
