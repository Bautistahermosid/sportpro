import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Team } from './entities/team.entity';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class TeamsService {
  constructor(
    @InjectRepository(Team)
    private teamsRepository: Repository<Team>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createTeamDto: CreateTeamDto): Promise<Team> {
    const team = this.teamsRepository.create(createTeamDto);
    
    if (createTeamDto.coachIds && createTeamDto.coachIds.length > 0) {
      const coaches = await this.usersRepository.findBy({
        id: In(createTeamDto.coachIds)
      });
      team.coaches = coaches;
    }
    
    return this.teamsRepository.save(team);
  }

  async findAll(): Promise<Team[]> {
    return this.teamsRepository.find({
      relations: ['coaches'],
    });
  }

  async findOne(id: number): Promise<Team> {
    const team = await this.teamsRepository.findOne({
      where: { id },
      relations: ['coaches'],
    });
    if (!team) {
      throw new NotFoundException(`Equipo con ID ${id} no encontrado`);
    }
    return team;
  }

  async findByLocation(location: string): Promise<Team[]> {
    return this.teamsRepository.find({
      where: { location },
      relations: ['coaches'],
    });
  }

  async findByCoachId(coachId: number): Promise<Team[]> {
    return this.teamsRepository
      .createQueryBuilder('team')
      .leftJoinAndSelect('team.coaches', 'coach')
      .where('coach.id = :coachId', { coachId })
      .getMany();
  }

  async update(id: number, updateTeamDto: UpdateTeamDto): Promise<Team> {
    const team = await this.findOne(id);
    
    if (updateTeamDto.coachIds !== undefined) {
      if (updateTeamDto.coachIds.length > 0) {
        const coaches = await this.usersRepository.findBy({
          id: In(updateTeamDto.coachIds)
        });
        team.coaches = coaches;
      } else {
        team.coaches = [];
      }
    }
    
    Object.assign(team, updateTeamDto);
    return this.teamsRepository.save(team);
  }

  async remove(id: number): Promise<void> {
    const result = await this.teamsRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Equipo con ID ${id} no encontrado`);
    }
  }

  async assignCoach(teamId: number, coachId: number): Promise<Team> {
    const team = await this.findOne(teamId);
    const coach = await this.usersRepository.findOne({ where: { id: coachId } });
    
    if (!coach) {
      throw new NotFoundException(`Usuario con ID ${coachId} no encontrado`);
    }
    
    if (!team.coaches) {
      team.coaches = [];
    }
    
    if (!team.coaches.find(c => c.id === coachId)) {
      team.coaches.push(coach);
      return this.teamsRepository.save(team);
    }
    
    return team;
  }

  async removeCoach(teamId: number, coachId: number): Promise<Team> {
    const team = await this.findOne(teamId);
    
    if (team.coaches) {
      team.coaches = team.coaches.filter(c => c.id !== coachId);
      return this.teamsRepository.save(team);
    }
    
    return team;
  }
}

