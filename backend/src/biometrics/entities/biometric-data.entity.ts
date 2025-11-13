import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Athlete } from '../../athletes/entities/athlete.entity';

@Entity('biometric_data')
export class BiometricData {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty()
  @Column({ type: 'decimal', precision: 5, scale: 2 })
  weight: number;

  @ApiProperty()
  @Column({ type: 'decimal', precision: 5, scale: 2 })
  height: number;

  @ApiProperty()
  @Column({ type: 'decimal', precision: 4, scale: 2 })
  bodyFat: number;

  @ApiProperty()
  @Column({ type: 'decimal', precision: 5, scale: 2 })
  muscleMass: number;

  @ApiProperty()
  @Column({ type: 'decimal', precision: 4, scale: 2 })
  waterPercentage: number;

  @ApiProperty()
  @Column({ type: 'decimal', precision: 3, scale: 2 })
  boneDensity: number;

  @ApiProperty()
  @Column({ type: 'decimal', precision: 3, scale: 1 })
  visceralFat: number;

  @ApiProperty()
  @Column()
  restingHeartRate: number;

  @ApiProperty()
  @Column()
  maxHeartRate: number;

  @ApiProperty()
  @Column({ type: 'decimal', precision: 4, scale: 2 })
  vo2Max: number;

  @ApiProperty()
  @Column({ type: 'json' })
  bloodPressure: { systolic: number; diastolic: number };

  @ApiProperty()
  @Column()
  bloodSugar: number;

  @ApiProperty()
  @Column()
  cholesterol: number;

  @ApiProperty()
  @Column()
  sleepScore: number;

  @ApiProperty()
  @Column({ type: 'json', nullable: true })
  sleepData: {
    totalSleepTime: number; // minutos
    deepSleep: number; // minutos
    lightSleep: number; // minutos
    remSleep: number; // minutos
    awakeTime: number; // minutos
    sleepEfficiency: number; // porcentaje
    bedtime: Date;
    wakeTime: Date;
    latency: number; // minutos para dormirse
  };

  @ApiProperty()
  @Column({ type: 'json', nullable: true })
  activityData: {
    steps: number;
    distance: number; // metros
    calories: number;
    activeMinutes: number;
    heartRateZones: {
      zone1: number; // minutos
      zone2: number;
      zone3: number;
      zone4: number;
      zone5: number;
    };
  };

  @ApiProperty()
  @Column({ type: 'decimal', precision: 3, scale: 1 })
  stressLevel: number;

  @ApiProperty()
  @Column()
  recoveryScore: number;

  @ApiProperty()
  @Column({ nullable: true })
  deviceSource: string; // 'google_fit', 'android_app', 'manual', etc.

  @ApiProperty()
  @Column({ nullable: true })
  deviceId: string; // ID del dispositivo que envió los datos

  @ApiProperty()
  @CreateDateColumn()
  recordedAt: Date;

  @ManyToOne(() => Athlete, athlete => athlete.biometricData)
  @JoinColumn({ name: 'athleteId' })
  athlete: Athlete;

  @Column()
  athleteId: number;
}
