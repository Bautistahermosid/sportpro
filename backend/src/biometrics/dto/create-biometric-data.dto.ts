import { IsNumber, IsOptional, IsObject, IsString, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { SleepDataDto, ActivityDataDto } from './sync-device-data.dto';

export class CreateBiometricDataDto {
  @ApiProperty()
  @IsNumber()
  weight: number;

  @ApiProperty()
  @IsNumber()
  height: number;

  @ApiProperty()
  @IsNumber()
  bodyFat: number;

  @ApiProperty()
  @IsNumber()
  muscleMass: number;

  @ApiProperty()
  @IsNumber()
  waterPercentage: number;

  @ApiProperty()
  @IsNumber()
  boneDensity: number;

  @ApiProperty()
  @IsNumber()
  visceralFat: number;

  @ApiProperty()
  @IsNumber()
  restingHeartRate: number;

  @ApiProperty()
  @IsNumber()
  maxHeartRate: number;

  @ApiProperty()
  @IsNumber()
  vo2Max: number;

  @ApiProperty()
  @IsObject()
  bloodPressure: { systolic: number; diastolic: number };

  @ApiProperty()
  @IsNumber()
  bloodSugar: number;

  @ApiProperty()
  @IsNumber()
  cholesterol: number;

  @ApiProperty()
  @IsNumber()
  sleepScore: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => SleepDataDto)
  sleepData?: SleepDataDto;

  @ApiProperty({ required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => ActivityDataDto)
  activityData?: ActivityDataDto;

  @ApiProperty()
  @IsNumber()
  stressLevel: number;

  @ApiProperty()
  @IsNumber()
  recoveryScore: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  deviceSource?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  deviceId?: string;

  @ApiProperty()
  @IsNumber()
  athleteId: number;
}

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
  @ValidateNested()
  @Type(() => SleepDataDto)
  sleepData?: SleepDataDto;

  @ApiProperty({ required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => ActivityDataDto)
  activityData?: ActivityDataDto;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  stressLevel?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  recoveryScore?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  deviceSource?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  deviceId?: string;
}
