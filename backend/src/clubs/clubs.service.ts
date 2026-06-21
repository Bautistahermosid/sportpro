import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Club } from './entities/club.entity';
import { CreateClubDto } from './dto/create-club.dto';
import { UpdateClubDto } from './dto/update-club.dto';

@Injectable()
export class ClubsService {
  constructor(
    @InjectRepository(Club)
    private clubsRepository: Repository<Club>,
  ) {}

  async create(createClubDto: CreateClubDto): Promise<Club> {
    const club = this.clubsRepository.create(createClubDto);
    return this.clubsRepository.save(club);
  }

  async findAll(): Promise<Club[]> {
    return this.clubsRepository.find({
      relations: ['teams'],
      order: { name: 'ASC' }
    });
  }

  async findOne(id: number): Promise<Club> {
    const club = await this.clubsRepository.findOne({
      where: { id },
      relations: ['teams', 'teams.coaches'],
    });
    if (!club) {
      throw new NotFoundException(`Club con ID ${id} no encontrado`);
    }
    return club;
  }

  async findByLocation(location: string): Promise<Club[]> {
    return this.clubsRepository.find({
      where: { location },
      relations: ['teams'],
    });
  }

  async findActive(): Promise<Club[]> {
    return this.clubsRepository.find({
      where: { isActive: true },
      relations: ['teams'],
      order: { name: 'ASC' }
    });
  }

  async update(id: number, updateClubDto: UpdateClubDto): Promise<Club> {
    const club = await this.findOne(id);
    Object.assign(club, updateClubDto);
    return this.clubsRepository.save(club);
  }

  async remove(id: number): Promise<void> {
    const result = await this.clubsRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Club con ID ${id} no encontrado`);
    }
  }

  async toggleActive(id: number): Promise<Club> {
    const club = await this.findOne(id);
    club.isActive = !club.isActive;
    return this.clubsRepository.save(club);
  }
}
