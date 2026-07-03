import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Match } from './match.entity';
import { Athlete } from '../../athletes/entities/athlete.entity';

@Entity('match_stats')
@Unique(['matchId', 'athleteId'])
export class MatchStats {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Match, (match) => match.stats, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'matchId' })
  match: Match;

  @ApiProperty()
  @Column()
  matchId: number;

  @ManyToOne(() => Athlete, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'athleteId' })
  athlete: Athlete;

  @ApiProperty()
  @Column()
  athleteId: number;

  @ApiProperty()
  @Column({ default: 0 })
  minutesPlayed: number;

  @ApiProperty()
  @Column({ default: 0 })
  goals: number;

  @ApiProperty()
  @Column({ default: 0 })
  assists: number;

  @ApiProperty()
  @Column({ default: 0 })
  shotsTotal: number;

  @ApiProperty()
  @Column({ default: 0 })
  shotsOnTarget: number;

  @ApiProperty()
  @Column({ default: 0 })
  passesTotal: number;

  @ApiProperty()
  @Column({ default: 0 })
  passesCompleted: number;

  @ApiProperty()
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  possessionPct: number;

  @ApiProperty()
  @Column({ default: 0 })
  yellowCards: number;

  @ApiProperty()
  @Column({ default: 0 })
  redCards: number;

  @ApiProperty()
  @CreateDateColumn()
  createdAt: Date;
}
