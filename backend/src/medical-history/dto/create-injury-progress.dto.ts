import { IsDateString, IsString, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInjuryProgressDto {
  @ApiProperty()
  @IsDateString()
  date: Date;

  @ApiProperty()
  @IsString()
  note: string;

  @ApiProperty()
  @IsNumber()
  painLevel: number;
}
