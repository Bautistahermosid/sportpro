import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { MedicalRecord } from './medical-record.entity';

@Entity('injury_progress')
export class InjuryProgress {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty()
  @Column()
  date: Date;

  @ApiProperty()
  @Column({ type: 'text' })
  note: string;

  @ApiProperty()
  @Column()
  painLevel: number; // 0-10

  @ApiProperty()
  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => MedicalRecord, medicalRecord => medicalRecord.progress)
  @JoinColumn({ name: 'medicalRecordId' })
  medicalRecord: MedicalRecord;

  @Column()
  medicalRecordId: number;
}
