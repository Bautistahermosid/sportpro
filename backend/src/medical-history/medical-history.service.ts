import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { MedicalRecord } from './entities/medical-record.entity';
import { InjuryProgress } from './entities/injury-progress.entity';
import { CreateMedicalRecordDto } from './dto/create-medical-record.dto';
import { UpdateMedicalRecordDto } from './dto/update-medical-record.dto';
import { CreateInjuryProgressDto } from './dto/create-injury-progress.dto';
import { Athlete } from '../athletes/entities/athlete.entity';

@Injectable()
export class MedicalHistoryService {
  constructor(
    @InjectRepository(MedicalRecord)
    private medicalRecordRepository: Repository<MedicalRecord>,
    @InjectRepository(InjuryProgress)
    private injuryProgressRepository: Repository<InjuryProgress>,
    @InjectRepository(Athlete)
    private athletesRepository: Repository<Athlete>,
  ) {}

  async checkAthleteAccess(athleteId: number, clubId?: number): Promise<void> {
    if (!clubId) return; // Super admin
    const athlete = await this.athletesRepository.findOne({ where: { id: athleteId } });
    if (!athlete || athlete.clubId !== clubId) {
      throw new NotFoundException(`Deportista con ID ${athleteId} no encontrado en tu club`);
    }
  }

  async create(createMedicalRecordDto: CreateMedicalRecordDto, clubId?: number): Promise<MedicalRecord> {
    await this.checkAthleteAccess(createMedicalRecordDto.athleteId, clubId);
    const medicalRecord = this.medicalRecordRepository.create(createMedicalRecordDto);
    return this.medicalRecordRepository.save(medicalRecord);
  }

  async findAll(clubId?: number): Promise<MedicalRecord[]> {
    let athleteIds: number[] = [];
    if (clubId) {
      const athletes = await this.athletesRepository.find({ where: { clubId } });
      athleteIds = athletes.map(a => a.id);
      if (athleteIds.length === 0) return [];
    }
    const where = clubId ? { athleteId: In(athleteIds) } : {};
    return this.medicalRecordRepository.find({
      where,
      relations: ['athlete', 'progress'],
      order: { date: 'DESC' },
    });
  }

  async findOne(id: number, clubId?: number): Promise<MedicalRecord> {
    const medicalRecord = await this.medicalRecordRepository.findOne({
      where: { id },
      relations: ['athlete', 'progress'],
    });
    if (!medicalRecord) {
      throw new NotFoundException(`Registro médico con ID ${id} no encontrado`);
    }
    await this.checkAthleteAccess(medicalRecord.athleteId, clubId);
    return medicalRecord;
  }

  async findByAthlete(athleteId: number, clubId?: number): Promise<MedicalRecord[]> {
    await this.checkAthleteAccess(athleteId, clubId);
    return this.medicalRecordRepository.find({
      where: { athleteId },
      relations: ['athlete', 'progress'],
      order: { date: 'DESC' },
    });
  }

  async update(id: number, updateMedicalRecordDto: UpdateMedicalRecordDto, clubId?: number): Promise<MedicalRecord> {
    await this.findOne(id, clubId); // Check access
    await this.medicalRecordRepository.update(id, updateMedicalRecordDto);
    return this.findOne(id, clubId);
  }

  async remove(id: number, clubId?: number): Promise<void> {
    await this.findOne(id, clubId); // Check access
    const result = await this.medicalRecordRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Registro médico con ID ${id} no encontrado`);
    }
  }

  async addProgress(medicalRecordId: number, createInjuryProgressDto: CreateInjuryProgressDto, clubId?: number): Promise<InjuryProgress> {
    await this.findOne(medicalRecordId, clubId); // Check access
    const progress = this.injuryProgressRepository.create({
      ...createInjuryProgressDto,
      medicalRecordId,
    });
    return this.injuryProgressRepository.save(progress);
  }

  async getProgressByRecord(medicalRecordId: number, clubId?: number): Promise<InjuryProgress[]> {
    await this.findOne(medicalRecordId, clubId); // Check access
    return this.injuryProgressRepository.find({
      where: { medicalRecordId },
      order: { date: 'ASC' },
    });
  }
}
