import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PassMapData } from './entities/pass-map-data.entity';

@Injectable()
export class PassMapService {
  constructor(
    @InjectRepository(PassMapData)
    private readonly passMapRepository: Repository<PassMapData>,
  ) {}

  async findByMatch(matchId: number): Promise<PassMapData[]> {
    return this.passMapRepository.find({
      where: { matchId },
      order: { minute: 'ASC', createdAt: 'ASC' },
    });
  }

  async create(createDto: any): Promise<PassMapData> {
    const newEvent = this.passMapRepository.create(createDto as PassMapData);
    return this.passMapRepository.save(newEvent);
  }

  async createMany(eventsDto: any[]): Promise<PassMapData[]> {
    const entities = eventsDto.map(event => this.passMapRepository.create(event as Partial<PassMapData>));
    return this.passMapRepository.save(entities);
  }

  async clearMatchData(matchId: number): Promise<void> {
    await this.passMapRepository.delete({ matchId });
  }
}
