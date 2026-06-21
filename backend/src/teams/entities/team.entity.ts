import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, ManyToOne, JoinTable, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Club } from '../../clubs/entities/club.entity';

@Entity('teams')
export class Team {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty()
  @Column({ unique: true })
  name: string;

  @ApiProperty()
  @Column({ nullable: true })
  description: string;

  @ApiProperty()
  @Column({ nullable: true })
  location: string; // Ej: "Morón", "Laferrere"

  @ApiProperty()
  @Column({ nullable: true })
  category: string; // Ej: "1", "2", "3" para Morón 1, Morón 2, etc.

  @ApiProperty()
  @Column({ nullable: true })
  sport: string; // Ej: "football", "basketball", "handball"

  @ApiProperty()
  @Column({ nullable: true })
  clubId: number; // ID del club al que pertenece

  @ManyToOne(() => Club, club => club.teams, { nullable: true })
  club: Club;

  @ManyToMany(() => User, user => user.teams)
  @JoinTable({
    name: 'user_teams',
    joinColumn: { name: 'team_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'user_id', referencedColumnName: 'id' }
  })
  coaches: User[];

  @ApiProperty()
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn()
  updatedAt: Date;
}

