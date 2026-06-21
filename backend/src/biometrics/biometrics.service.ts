import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual, In } from 'typeorm';
import { BiometricData } from './entities/biometric-data.entity';
import { Athlete } from '../athletes/entities/athlete.entity';
import { CreateBiometricDataDto } from './dto/create-biometric-data.dto';
import { UpdateBiometricDataDto } from './dto/update-biometric-data.dto';
import { SyncDeviceDataDto } from './dto/sync-device-data.dto';

@Injectable()
export class BiometricsService {
  constructor(
    @InjectRepository(BiometricData)
    private biometricDataRepository: Repository<BiometricData>,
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

  async create(createBiometricDataDto: CreateBiometricDataDto, clubId?: number): Promise<BiometricData> {
    await this.checkAthleteAccess(createBiometricDataDto.athleteId, clubId);
    const biometricData = this.biometricDataRepository.create(createBiometricDataDto);
    return this.biometricDataRepository.save(biometricData);
  }

  async findAll(clubId?: number): Promise<BiometricData[]> {
    let athleteIds: number[] = [];
    if (clubId) {
      const athletes = await this.athletesRepository.find({ where: { clubId } });
      athleteIds = athletes.map(a => a.id);
      if (athleteIds.length === 0) return [];
    }
    const where = clubId ? { athleteId: In(athleteIds) } : {};
    return this.biometricDataRepository.find({
      where,
      relations: ['athlete'],
      order: { recordedAt: 'DESC' },
    });
  }

  async findOne(id: number, clubId?: number): Promise<BiometricData> {
    const biometricData = await this.biometricDataRepository.findOne({
      where: { id },
      relations: ['athlete'],
    });
    if (!biometricData) {
      throw new NotFoundException(`Datos biométricos con ID ${id} no encontrados`);
    }
    await this.checkAthleteAccess(biometricData.athleteId, clubId);
    return biometricData;
  }

  async findByAthlete(athleteId: number, clubId?: number): Promise<BiometricData[]> {
    await this.checkAthleteAccess(athleteId, clubId);
    return this.biometricDataRepository.find({
      where: { athleteId },
      relations: ['athlete'],
      order: { recordedAt: 'DESC' },
    });
  }

  async getLatestByAthlete(athleteId: number, clubId?: number): Promise<BiometricData> {
    await this.checkAthleteAccess(athleteId, clubId);
    const biometricData = await this.biometricDataRepository.findOne({
      where: { athleteId },
      relations: ['athlete'],
      order: { recordedAt: 'DESC' },
    });
    if (!biometricData) {
      throw new NotFoundException(`No se encontraron datos biométricos para el deportista ${athleteId}`);
    }
    return biometricData;
  }

  async update(id: number, updateBiometricDataDto: UpdateBiometricDataDto, clubId?: number): Promise<BiometricData> {
    await this.findOne(id, clubId); // Check access
    await this.biometricDataRepository.update(id, updateBiometricDataDto);
    return this.findOne(id, clubId);
  }

  async remove(id: number, clubId?: number): Promise<void> {
    await this.findOne(id, clubId); // Check access
    const result = await this.biometricDataRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Datos biométricos con ID ${id} no encontrados`);
    }
  }

  async syncDeviceData(syncDeviceDataDto: SyncDeviceDataDto, clubId?: number): Promise<BiometricData> {
    await this.checkAthleteAccess(syncDeviceDataDto.athleteId, clubId);
    // Buscar los últimos datos biométricos del deportista para completar campos faltantes
    const latestData = await this.biometricDataRepository.findOne({
      where: { athleteId: syncDeviceDataDto.athleteId },
      order: { recordedAt: 'DESC' },
    });

    // Calcular sleepScore si no se proporciona
    let sleepScore = syncDeviceDataDto.sleepScore;
    if (!sleepScore && syncDeviceDataDto.sleepData) {
      const { sleepEfficiency, totalSleepTime, latency } = syncDeviceDataDto.sleepData;
      // Calcular score basado en eficiencia, tiempo total y latencia
      sleepScore = Math.round(
        (sleepEfficiency * 0.5) +
        (Math.min(totalSleepTime / 480, 1) * 30) + // 8 horas = 100%
        (Math.max(0, (30 - latency) / 30) * 20) // Menos latencia = mejor
      );
      sleepScore = Math.min(100, Math.max(0, sleepScore));
    }

    // Crear nuevo registro de datos biométricos
    const biometricData = this.biometricDataRepository.create({
      athleteId: syncDeviceDataDto.athleteId,
      weight: syncDeviceDataDto.weight ?? latestData?.weight ?? 70,
      height: latestData?.height ?? 175,
      bodyFat: latestData?.bodyFat ?? 15,
      muscleMass: latestData?.muscleMass ?? 60,
      waterPercentage: latestData?.waterPercentage ?? 60,
      boneDensity: latestData?.boneDensity ?? 2.5,
      visceralFat: latestData?.visceralFat ?? 10,
      restingHeartRate: syncDeviceDataDto.restingHeartRate ?? latestData?.restingHeartRate ?? 70,
      maxHeartRate: syncDeviceDataDto.maxHeartRate ?? latestData?.maxHeartRate ?? 190,
      vo2Max: latestData?.vo2Max ?? 45,
      bloodPressure: latestData?.bloodPressure ?? { systolic: 120, diastolic: 80 },
      bloodSugar: latestData?.bloodSugar ?? 90,
      cholesterol: latestData?.cholesterol ?? 180,
      sleepScore: sleepScore ?? latestData?.sleepScore ?? 75,
      sleepData: syncDeviceDataDto.sleepData ? {
        ...syncDeviceDataDto.sleepData,
        bedtime: new Date(syncDeviceDataDto.sleepData.bedtime),
        wakeTime: new Date(syncDeviceDataDto.sleepData.wakeTime),
      } : null,
      activityData: syncDeviceDataDto.activityData ?? null,
      stressLevel: latestData?.stressLevel ?? 3,
      recoveryScore: latestData?.recoveryScore ?? 80,
      deviceSource: syncDeviceDataDto.deviceSource,
      deviceId: syncDeviceDataDto.deviceId,
      recordedAt: syncDeviceDataDto.recordedAt ? new Date(syncDeviceDataDto.recordedAt) : new Date(),
    });

    return this.biometricDataRepository.save(biometricData);
  }

  async getSleepData(athleteId: number, days: number = 7, clubId?: number): Promise<BiometricData[]> {
    await this.checkAthleteAccess(athleteId, clubId);
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - days);

    const allData = await this.biometricDataRepository.find({
      where: {
        athleteId,
        recordedAt: MoreThanOrEqual(dateLimit),
      },
      order: { recordedAt: 'DESC' },
    });

    // Filtrar solo los que tienen datos de sueño
    return allData.filter(data => data.sleepData !== null && data.sleepData !== undefined);
  }

  async getActivityData(athleteId: number, days: number = 7, clubId?: number): Promise<BiometricData[]> {
    await this.checkAthleteAccess(athleteId, clubId);
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - days);

    const allData = await this.biometricDataRepository.find({
      where: {
        athleteId,
        recordedAt: MoreThanOrEqual(dateLimit),
      },
      order: { recordedAt: 'DESC' },
    });

    // Filtrar solo los que tienen datos de actividad
    return allData.filter(data => data.activityData !== null && data.activityData !== undefined);
  }
}
