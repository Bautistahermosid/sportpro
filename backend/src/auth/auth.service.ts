import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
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
