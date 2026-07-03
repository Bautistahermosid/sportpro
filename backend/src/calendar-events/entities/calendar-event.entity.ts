import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Team } from '../../teams/entities/team.entity';

@Entity('calendar_events')
export class CalendarEvent {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty()
  @Column()
  title: string;

  @ApiProperty()
  @Column({ type: 'date' })
  eventDate: Date;

  @ApiProperty()
  @Column({ type: 'time' })
  eventTime: string;

  @ApiProperty()
  @Column()
  durationMin: number;

  @ApiProperty()
  @Column()
  type: string; // 'training', 'match', 'recovery', 'medical', 'other'

  @ApiProperty()
  @Column()
  intensity: string; // 'low', 'medium', 'high'

  @ApiProperty()
  @Column({ type: 'text', nullable: true })
  notes: string;

  @ApiProperty()
  @Column({ default: false })
  completed: boolean;

  @ManyToOne(() => Team, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'teamId' })
  team: Team;

  @ApiProperty()
  @Column()
  teamId: number;

  @ApiProperty()
  @CreateDateColumn()
  createdAt: Date;
}
