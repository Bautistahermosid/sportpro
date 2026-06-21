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

  async create(createAthleteDto: CreateAthleteDto, clubId?: number): Promise<Athlete> {
    const athlete = this.athletesRepository.create({
      ...createAthleteDto,
      clubId,
    });
    return this.athletesRepository.save(athlete);
  }

  async findAll(clubId?: number): Promise<Athlete[]> {
    const where = clubId ? { clubId } : {};
    return this.athletesRepository.find({
      where,
      relations: ['user'],
    });
  }

  async findOne(id: number, clubId?: number): Promise<Athlete> {
    const athlete = await this.athletesRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!athlete || (clubId && athlete.clubId !== clubId)) {
      throw new NotFoundException(`Deportista con ID ${id} no encontrado`);
    }
    return athlete;
  }

  async findByUserId(userId: number, clubId?: number): Promise<Athlete[]> {
    const where: any = { userId };
    if (clubId) {
      where.clubId = clubId;
    }
    return this.athletesRepository.find({
      where,
      relations: ['user'],
    });
  }

  async update(id: number, updateAthleteDto: UpdateAthleteDto, clubId?: number): Promise<Athlete> {
    await this.findOne(id, clubId); // Check access
    await this.athletesRepository.update(id, updateAthleteDto);
    return this.findOne(id, clubId);
  }

  async remove(id: number, clubId?: number): Promise<void> {
    await this.findOne(id, clubId); // Check access
    const result = await this.athletesRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Deportista con ID ${id} no encontrado`);
    }
  }
}
