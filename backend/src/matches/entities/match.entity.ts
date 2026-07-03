import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Team } from '../../teams/entities/team.entity';
import { CalendarEvent } from '../../calendar-events/entities/calendar-event.entity';
import { MatchStats } from './match-stats.entity';

@Entity('matches')
export class Match {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty()
  @Column()
  opponent: string;

  @ApiProperty()
  @Column({ type: 'timestamptz' })
  matchDate: Date;

  @ApiProperty()
  @Column({ nullable: true })
  location: string;

  @ApiProperty()
  @Column({ default: true })
  isHome: boolean;

  @ApiProperty()
  @Column({ default: 0 })
  scoreHome: number;

  @ApiProperty()
  @Column({ default: 0 })
  scoreAway: number;

  @ManyToOne(() => Team, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'teamId' })
  team: Team;

  @ApiProperty()
  @Column()
  teamId: number;

  @ManyToOne(() => CalendarEvent, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'calendarEventId' })
  calendarEvent: CalendarEvent;

  @ApiProperty()
  @Column({ nullable: true })
  calendarEventId: number;

  @OneToMany(() => MatchStats, (stats) => stats.match)
  stats: MatchStats[];

  @ApiProperty()
  @CreateDateColumn()
  createdAt: Date;
}
