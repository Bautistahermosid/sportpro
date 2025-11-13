import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MedicalRecord } from './entities/medical-record.entity';
import { InjuryProgress } from './entities/injury-progress.entity';
import { CreateMedicalRecordDto } from './dto/create-medical-record.dto';
import { UpdateMedicalRecordDto } from './dto/update-medical-record.dto';
import { CreateInjuryProgressDto } from './dto/create-injury-progress.dto';

@Injectable()
export class MedicalHistoryService {
  constructor(
    @InjectRepository(MedicalRecord)
    private medicalRecordRepository: Repository<MedicalRecord>,
    @InjectRepository(InjuryProgress)
    private injuryProgressRepository: Repository<InjuryProgress>,
  ) {}

  async create(createMedicalRecordDto: CreateMedicalRecordDto): Promise<MedicalRecord> {
    const medicalRecord = this.medicalRecordRepository.create(createMedicalRecordDto);
    return this.medicalRecordRepository.save(medicalRecord);
  }

  async findAll(athleteId?: number): Promise<MedicalRecord[]> {
    const where = athleteId ? { athleteId } : {};
    return this.medicalRecordRepository.find({
      where,
      relations: ['athlete', 'progress'],
      order: { date: 'DESC' },
    });
  }

  async findOne(id: number): Promise<MedicalRecord> {
    const medicalRecord = await this.medicalRecordRepository.findOne({
      where: { id },
      relations: ['athlete', 'progress'],
    });
    if (!medicalRecord) {
      throw new NotFoundException(`Registro médico con ID ${id} no encontrado`);
    }
    return medicalRecord;
  }

  async findByAthlete(athleteId: number): Promise<MedicalRecord[]> {
    return this.medicalRecordRepository.find({
      where: { athleteId },
      relations: ['athlete', 'progress'],
      order: { date: 'DESC' },
    });
  }

  async update(id: number, updateMedicalRecordDto: UpdateMedicalRecordDto): Promise<MedicalRecord> {
    await this.medicalRecordRepository.update(id, updateMedicalRecordDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.medicalRecordRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Registro médico con ID ${id} no encontrado`);
    }
  }

  async addProgress(medicalRecordId: number, createInjuryProgressDto: CreateInjuryProgressDto): Promise<InjuryProgress> {
    await this.findOne(medicalRecordId);
    const progress = this.injuryProgressRepository.create({
      ...createInjuryProgressDto,
      medicalRecordId,
    });
    return this.injuryProgressRepository.save(progress);
  }

  async getProgressByRecord(medicalRecordId: number): Promise<InjuryProgress[]> {
    return this.injuryProgressRepository.find({
      where: { medicalRecordId },
      order: { date: 'ASC' },
    });
  }
}
