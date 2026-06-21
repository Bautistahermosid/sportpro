import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BiometricsService } from './biometrics.service';
import { BiometricsController } from './biometrics.controller';
import { BiometricData } from './entities/biometric-data.entity';
import { Athlete } from '../athletes/entities/athlete.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BiometricData, Athlete])],
  controllers: [BiometricsController],
  providers: [BiometricsService],
  exports: [BiometricsService],
})
export class BiometricsModule {}
