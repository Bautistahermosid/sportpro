import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Match } from '../../matches/entities/match.entity';
import { Athlete } from '../../athletes/entities/athlete.entity';

@Entity('pass_map_data')
export class PassMapData {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Match, { onDelete: 'CASCADE' })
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
  @Column()
  eventType: string; // 'pass', 'shot', 'heatmap_point'

  @ApiProperty()
  @Column({ type: 'decimal', precision: 5, scale: 2 })
  xStart: number;

  @ApiProperty()
  @Column({ type: 'decimal', precision: 5, scale: 2 })
  yStart: number;

  @ApiProperty()
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  xEnd: number;

  @ApiProperty()
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  yEnd: number;

  @ApiProperty()
  @Column({ nullable: true })
  success: boolean;

  @ApiProperty()
  @Column()
  minute: number;

  @ApiProperty()
  @CreateDateColumn()
  createdAt: Date;
}
