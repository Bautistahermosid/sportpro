import { IsNumber, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateBiometricDataDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  weight?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  height?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  bodyFat?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  muscleMass?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  waterPercentage?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  boneDensity?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  visceralFat?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  restingHeartRate?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  maxHeartRate?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  vo2Max?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  bloodPressure?: { systolic: number; diastolic: number };

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  bloodSugar?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  cholesterol?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  sleepScore?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  stressLevel?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  recoveryScore?: number;
}
