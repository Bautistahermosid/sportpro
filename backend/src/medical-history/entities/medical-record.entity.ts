import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Athlete } from '../../athletes/entities/athlete.entity';
import { InjuryProgress } from './injury-progress.entity';

export enum InjuryStatus {
  EN_SEGUIMIENTO = 'En seguimiento',
  EN_RECUPERACION = 'En recuperación',
  CURADO = 'Curado',
}

export enum InjurySeverity {
  LEVE = 'Leve',
  MODERADO = 'Moderado',
  GRAVE = 'Grave',
}

@Entity('medical_records')
export class MedicalRecord {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty()
  @Column()
  type: string;

  @ApiProperty()
  @Column()
  location: string;

  @ApiProperty()
  @Column()
  date: Date;

  @ApiProperty({ enum: InjurySeverity })
  @Column({
    type: 'enum',
    enum: InjurySeverity,
  })
  severity: InjurySeverity;

  @ApiProperty({ enum: InjuryStatus })
  @Column({
    type: 'enum',
    enum: InjuryStatus,
  })
  status: InjuryStatus;

  @ApiProperty()
  @Column({ type: 'text' })
  description: string;

  @ApiProperty()
  @Column({ type: 'text' })
  treatment: string;

  @ApiProperty()
  @Column()
  doctor: string;

  @ApiProperty()
  @Column({ nullable: true })
  followUpDate: Date;

  @ApiProperty()
  @Column({ type: 'json', nullable: true })
  restrictions: string[];

  @ApiProperty()
  @Column({ type: 'json', nullable: true })
  medications: string[];

  @ApiProperty()
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Athlete, athlete => athlete.medicalRecords)
  @JoinColumn({ name: 'athleteId' })
  athlete: Athlete;

  @Column()
  athleteId: number;

  @OneToMany(() => InjuryProgress, progress => progress.medicalRecord)
  progress: InjuryProgress[];
}
