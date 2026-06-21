import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToMany, ManyToOne } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Team } from '../../teams/entities/team.entity';
import { Club } from '../../clubs/entities/club.entity';

export enum UserRole {
  CT = 'ct',
  DEPORTISTA = 'deportista',
}

@Entity('users')
export class User {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty()
  @Column({ unique: true })
  username: string;

  @Column()
  password: string;

  @ApiProperty({ enum: UserRole })
  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.DEPORTISTA,
  })
  role: UserRole;

  @ApiProperty()
  @Column()
  firstName: string;

  @ApiProperty()
  @Column()
  lastName: string;

  @ApiProperty()
  @Column({ unique: true })
  email: string;

  @ApiProperty()
  @Column({ nullable: true })
  phone: string;

  @ApiProperty()
  @Column({ nullable: true })
  sport: string; // Deporte practicado

  @ApiProperty()
  @Column({ nullable: true })
  position: string; // Posición/rol dentro del equipo

  @ApiProperty()
  @Column({ default: false })
  completedOnboarding: boolean; // Flag para verificar si completó el onboarding

  @ManyToMany(() => Team, team => team.coaches)
  teams: Team[];

  @ApiProperty()
  @Column({ nullable: true })
  clubId: number;

  @ManyToOne(() => Club, { nullable: true })
  club: Club;

  @ApiProperty()
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn()
  updatedAt: Date;
}
