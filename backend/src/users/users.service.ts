import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { Team } from '../teams/entities/team.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CompleteOnboardingDto } from './dto/complete-onboarding.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Team)
    private teamsRepository: Repository<Team>,
  ) {}

  async create(createUserDto: CreateUserDto, clubId?: number): Promise<User> {
    const user = this.usersRepository.create({
      ...createUserDto,
      clubId,
    });
    return this.usersRepository.save(user);
  }

  async findAll(clubId?: number): Promise<User[]> {
    const where = clubId ? { clubId } : {};
    return this.usersRepository.find({
      where,
      select: ['id', 'username', 'role', 'firstName', 'lastName', 'email', 'phone', 'clubId', 'createdAt', 'updatedAt'],
    });
  }

  async findOne(id: number, clubId?: number): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      select: ['id', 'username', 'role', 'firstName', 'lastName', 'email', 'phone', 'clubId', 'createdAt', 'updatedAt'],
    });
    if (!user || (clubId && user.clubId !== clubId)) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    return user;
  }

  async findByUsername(username: string): Promise<User> {
    return this.usersRepository.findOne({ where: { username }, relations: ['teams'] });
  }

  async update(id: number, updateUserDto: UpdateUserDto, clubId?: number): Promise<User> {
    await this.findOne(id, clubId); // Check access
    await this.usersRepository.update(id, updateUserDto);
    return this.findOne(id, clubId);
  }

  async completeOnboarding(id: number, completeOnboardingDto: CompleteOnboardingDto, clubId?: number): Promise<User> {
    const user = await this.usersRepository.findOne({ 
      where: { id },
      relations: ['teams']
    });
    if (!user || (clubId && user.clubId !== clubId)) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    // Actualizar los campos del onboarding
    user.sport = completeOnboardingDto.sport || user.sport;
    user.position = completeOnboardingDto.position || user.position;
    user.completedOnboarding = true;

    // Si se proporciona un teamId, asociar el usuario con ese equipo
    if (completeOnboardingDto.teamId) {
      const team = await this.teamsRepository.findOne({ 
        where: { id: completeOnboardingDto.teamId },
        relations: ['coaches']
      });
      
      if (!team) {
        throw new NotFoundException(`Equipo con ID ${completeOnboardingDto.teamId} no encontrado`);
      }

      // Inicializar el array de teams si no existe
      if (!user.teams) {
        user.teams = [];
      }

      // Si el rol es CT y no está ya en el equipo, agregarlo
      if (user.role === 'ct' && !team.coaches.some(coach => coach.id === user.id)) {
        team.coaches.push(user);
        await this.teamsRepository.save(team);
      }

      // Agregar el equipo al usuario si no lo tiene ya
      if (!user.teams.some(t => t.id === team.id)) {
        user.teams.push(team);
      }
    }

    await this.usersRepository.save(user);
    
    // Devolver el usuario sin la contraseña pero con los equipos
    const { password, ...result } = user;
    return result as User;
  }

  async remove(id: number, clubId?: number): Promise<void> {
    await this.findOne(id, clubId); // Check access
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
  }
}
