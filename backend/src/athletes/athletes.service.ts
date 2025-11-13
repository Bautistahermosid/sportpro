import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Athlete } from './entities/athlete.entity';
import { CreateAthleteDto } from './dto/create-athlete.dto';
import { UpdateAthleteDto } from './dto/update-athlete.dto';

@Injectable()
export class AthletesService {
  constructor(
    @InjectRepository(Athlete)
    private athletesRepository: Repository<Athlete>,
  ) {}

  async create(createAthleteDto: CreateAthleteDto): Promise<Athlete> {
    const athlete = this.athletesRepository.create(createAthleteDto);
    return this.athletesRepository.save(athlete);
  }

  async findAll(): Promise<Athlete[]> {
    return this.athletesRepository.find({
      relations: ['user'],
    });
  }

  async findOne(id: number): Promise<Athlete> {
    const athlete = await this.athletesRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!athlete) {
      throw new NotFoundException(`Deportista con ID ${id} no encontrado`);
    }
    return athlete;
  }

  async findByUserId(userId: number): Promise<Athlete[]> {
    return this.athletesRepository.find({
      where: { userId },
      relations: ['user'],
    });
  }

  async update(id: number, updateAthleteDto: UpdateAthleteDto): Promise<Athlete> {
    await this.athletesRepository.update(id, updateAthleteDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.athletesRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Deportista con ID ${id} no encontrado`);
    }
  }
}
