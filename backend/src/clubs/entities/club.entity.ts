import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Team } from '../../teams/entities/team.entity';

@Entity('clubs')
export class Club {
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
  location: string; // Ej: "Buenos Aires", "Morón"

  @ApiProperty()
  @Column({ nullable: true })
  address: string; // Dirección física del club

  @ApiProperty()
  @Column({ nullable: true })
  phone: string;

  @ApiProperty()
  @Column({ nullable: true })
  email: string;

  @ApiProperty()
  @Column({ nullable: true })
  logo: string; // URL del logo del club

  @ApiProperty()
  @Column({ nullable: true })
  foundedYear: number; // Año de fundación

  @ApiProperty()
  @Column({ nullable: true })
  colors: string; // Colores del club (ej: "Azul y Blanco")

  @ApiProperty()
  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => Team, team => team.club)
  teams: Team[]; // Divisiones del club

  @ApiProperty()
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn()
  updatedAt: Date;
}
