import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CompleteOnboardingDto {
  @ApiProperty({ description: 'ID del club seleccionado', required: false })
  @IsOptional()
  @IsNumber()
  clubId?: number;

  @ApiProperty({ description: 'ID del equipo seleccionado', required: false })
  @IsOptional()
  @IsNumber()
  teamId?: number;

  @ApiProperty({ description: 'Deporte practicado', required: false })
  @IsOptional()
  @IsString()
  sport?: string;

  @ApiProperty({ description: 'Posición o rol dentro del equipo', required: false })
  @IsOptional()
  @IsString()
  position?: string;
}
