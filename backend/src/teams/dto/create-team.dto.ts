import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsArray, IsNumber } from 'class-validator';

export class CreateTeamDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  sport?: string;

  @ApiProperty({ required: false, description: 'ID del club al que pertenece' })
  @IsNumber()
  @IsOptional()
  clubId?: number;

  @ApiProperty({ required: false, type: [Number] })
  @IsArray()
  @IsOptional()
  coachIds?: number[];
}

