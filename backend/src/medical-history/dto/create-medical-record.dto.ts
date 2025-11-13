import { IsString, IsEnum, IsDateString, IsArray, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { InjuryStatus, InjurySeverity } from '../entities/medical-record.entity';

export class CreateMedicalRecordDto {
  @ApiProperty()
  @IsString()
  type: string;

  @ApiProperty()
  @IsString()
  location: string;

  @ApiProperty()
  @IsDateString()
  date: Date;

  @ApiProperty({ enum: InjurySeverity })
  @IsEnum(InjurySeverity)
  severity: InjurySeverity;

  @ApiProperty({ enum: InjuryStatus })
  @IsEnum(InjuryStatus)
  status: InjuryStatus;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsString()
  treatment: string;

  @ApiProperty()
  @IsString()
  doctor: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  followUpDate?: Date;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  restrictions?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  medications?: string[];

  @ApiProperty()
  @IsNumber()
  athleteId: number;
}

export class UpdateMedicalRecordDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  date?: Date;

  @ApiProperty({ enum: InjurySeverity, required: false })
  @IsOptional()
  @IsEnum(InjurySeverity)
  severity?: InjurySeverity;

  @ApiProperty({ enum: InjuryStatus, required: false })
  @IsOptional()
  @IsEnum(InjuryStatus)
  status?: InjuryStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  treatment?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  doctor?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  followUpDate?: Date;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  restrictions?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  medications?: string[];
}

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
