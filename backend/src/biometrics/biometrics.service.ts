import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { BiometricData } from './entities/biometric-data.entity';
import { CreateBiometricDataDto } from './dto/create-biometric-data.dto';
import { UpdateBiometricDataDto } from './dto/update-biometric-data.dto';
import { SyncDeviceDataDto } from './dto/sync-device-data.dto';

@Injectable()
export class BiometricsService {
  constructor(
    @InjectRepository(BiometricData)
    private biometricDataRepository: Repository<BiometricData>,
  ) {}

  async create(createBiometricDataDto: CreateBiometricDataDto): Promise<BiometricData> {
    const biometricData = this.biometricDataRepository.create(createBiometricDataDto);
    return this.biometricDataRepository.save(biometricData);
  }

  async findAll(athleteId?: number): Promise<BiometricData[]> {
    const where = athleteId ? { athleteId } : {};
    return this.biometricDataRepository.find({
      where,
      relations: ['athlete'],
      order: { recordedAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<BiometricData> {
    const biometricData = await this.biometricDataRepository.findOne({
      where: { id },
      relations: ['athlete'],
    });
    if (!biometricData) {
      throw new NotFoundException(`Datos biométricos con ID ${id} no encontrados`);
    }
    return biometricData;
  }

  async findByAthlete(athleteId: number): Promise<BiometricData[]> {
    return this.biometricDataRepository.find({
      where: { athleteId },
      relations: ['athlete'],
      order: { recordedAt: 'DESC' },
    });
  }

  async getLatestByAthlete(athleteId: number): Promise<BiometricData> {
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

  async update(id: number, updateBiometricDataDto: UpdateBiometricDataDto): Promise<BiometricData> {
    await this.biometricDataRepository.update(id, updateBiometricDataDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.biometricDataRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Datos biométricos con ID ${id} no encontrados`);
    }
  }

  async syncDeviceData(syncDeviceDataDto: SyncDeviceDataDto): Promise<BiometricData> {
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

  async getSleepData(athleteId: number, days: number = 7): Promise<BiometricData[]> {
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

  async getActivityData(athleteId: number, days: number = 7): Promise<BiometricData[]> {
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
