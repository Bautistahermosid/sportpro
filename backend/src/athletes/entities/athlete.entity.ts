import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Club } from '../../clubs/entities/club.entity';
import { BiometricData } from '../../biometrics/entities/biometric-data.entity';
import { MedicalRecord } from '../../medical-history/entities/medical-record.entity';

@Entity('athletes')
export class Athlete {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty()
  @Column()
  firstName: string;

  @ApiProperty()
  @Column()
  lastName: string;

  @ApiProperty()
  @Column({ nullable: true })
  position: string;

  @ApiProperty()
  @Column({ nullable: true })
  jerseyNumber: number;

  @ApiProperty()
  @Column({ nullable: true })
  dateOfBirth: Date;

  @ApiProperty()
  @Column({ nullable: true })
  height: number; // en cm

  @ApiProperty()
  @Column({ nullable: true })
  weight: number; // en kg

  @ApiProperty()
  @Column({ nullable: true })
  nationality: string;

  @ApiProperty()
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty()
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: number;

  @ApiProperty()
  @Column({ nullable: true })
  clubId: number;

  @ManyToOne(() => Club, { nullable: true })
  club: Club;

  @OneToMany(() => BiometricData, biometricData => biometricData.athlete)
  biometricData: BiometricData[];

  @OneToMany(() => MedicalRecord, medicalRecord => medicalRecord.athlete)
  medicalRecords: MedicalRecord[];
}
