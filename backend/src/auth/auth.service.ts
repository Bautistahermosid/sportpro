import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Club } from '../clubs/entities/club.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterClubDto } from './dto/register-club.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Club)
    private clubsRepository: Repository<Club>,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const user = await this.usersRepository.findOne({ 
      where: { username },
      relations: ['teams']
    });
    if (user && await bcrypt.compare(password, user.password)) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.username, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Preparar información de equipos para el token
    const teamIds = user.teams ? user.teams.map(team => team.id) : [];
    const teams = user.teams ? user.teams.map(team => ({
      id: team.id,
      name: team.name,
      location: team.location,
      category: team.category,
    })) : [];

    const payload = { 
      username: user.username, 
      sub: user.id, 
      role: user.role,
      clubId: user.clubId,
      teamIds: teamIds
    };
    
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        teams: teams,
        completedOnboarding: user.completedOnboarding,
        sport: user.sport,
        position: user.position,
        clubId: user.clubId,
      },
    };
  }

  async registerClub(dto: RegisterClubDto) {
    // 1. Verificar si el usuario ya existe
    const existingUser = await this.usersRepository.findOne({
      where: [{ username: dto.username }, { email: dto.email }]
    });
    if (existingUser) {
      throw new ConflictException('El nombre de usuario o correo electrónico ya está registrado');
    }

    // 2. Verificar si el club ya existe
    const existingClub = await this.clubsRepository.findOne({
      where: { name: dto.clubName }
    });
    if (existingClub) {
      throw new ConflictException('El nombre del club ya está registrado');
    }

    // 3. Crear el Club
    const club = this.clubsRepository.create({
      name: dto.clubName,
      location: dto.clubLocation,
      isActive: true,
    });
    const savedClub = await this.clubsRepository.save(club);

    // 4. Crear el Usuario Entrenador (CT)
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = this.usersRepository.create({
      username: dto.username,
      password: hashedPassword,
      role: 'ct' as any,
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      clubId: savedClub.id,
      completedOnboarding: false,
    });
    const savedUser = await this.usersRepository.save(user);

    // 5. Devolver login automático
    const payload = {
      username: savedUser.username,
      sub: savedUser.id,
      role: savedUser.role,
      clubId: savedUser.clubId,
      teamIds: []
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: savedUser.id,
        username: savedUser.username,
        role: savedUser.role,
        firstName: savedUser.firstName,
        lastName: savedUser.lastName,
        email: savedUser.email,
        teams: [],
        completedOnboarding: false,
        clubId: savedUser.clubId,
      },
    };
  }

  async createDefaultUsers() {
    const users = [
      {
        username: 'ct',
        password: 'ct123',
        role: 'ct',
        firstName: 'Entrenador',
        lastName: 'Principal',
        email: 'ct@sports.com',
      },
      {
        username: 'deportista',
        password: 'deportista123',
        role: 'deportista',
        firstName: 'Deportista',
        lastName: 'Ejemplo',
        email: 'deportista@sports.com',
      },
      {
        username: 'admin',
        password: 'admin123',
        role: 'ct',
        firstName: 'Administrador',
        lastName: 'Sistema',
        email: 'admin@sports.com',
      },
    ];

    for (const userData of users) {
      const existingUser = await this.usersRepository.findOne({ 
        where: { username: userData.username } 
      });
      
      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        const user = this.usersRepository.create({
          ...userData,
          password: hashedPassword,
          role: userData.role as any,
        });
        await this.usersRepository.save(user);
      }
    }
  }
}
