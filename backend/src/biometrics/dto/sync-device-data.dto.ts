import { IsNumber, IsOptional, IsObject, IsString, IsDateString, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class SleepDataDto {
  @ApiProperty()
  @IsNumber()
  totalSleepTime: number; // minutos

  @ApiProperty()
  @IsNumber()
  deepSleep: number; // minutos

  @ApiProperty()
  @IsNumber()
  lightSleep: number; // minutos

  @ApiProperty()
  @IsNumber()
  remSleep: number; // minutos

  @ApiProperty()
  @IsNumber()
  awakeTime: number; // minutos

  @ApiProperty()
  @IsNumber()
  sleepEfficiency: number; // porcentaje

  @ApiProperty()
  @IsDateString()
  bedtime: string;

  @ApiProperty()
  @IsDateString()
  wakeTime: string;

  @ApiProperty()
  @IsNumber()
  latency: number; // minutos
}

export class HeartRateZonesDto {
  @ApiProperty()
  @IsNumber()
  zone1: number; // minutos

  @ApiProperty()
  @IsNumber()
  zone2: number;

  @ApiProperty()
  @IsNumber()
  zone3: number;

  @ApiProperty()
  @IsNumber()
  zone4: number;

  @ApiProperty()
  @IsNumber()
  zone5: number;
}

export class ActivityDataDto {
  @ApiProperty()
  @IsNumber()
  steps: number;

  @ApiProperty()
  @IsNumber()
  distance: number; // metros

  @ApiProperty()
  @IsNumber()
  calories: number;

  @ApiProperty()
  @IsNumber()
  activeMinutes: number;

  @ApiProperty()
  @ValidateNested()
  @Type(() => HeartRateZonesDto)
  heartRateZones: HeartRateZonesDto;
}

export class SyncDeviceDataDto {
  @ApiProperty()
  @IsNumber()
  athleteId: number;

  @ApiProperty()
  @IsString()
  deviceSource: string; // 'google_fit', 'android_app', 'samsung_health', etc.

  @ApiProperty()
  @IsString()
  deviceId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  weight?: number;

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
  sleepScore?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  recordedAt?: string;
}

