import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BiometricsService } from './biometrics.service';
import { BiometricsController } from './biometrics.controller';
import { BiometricData } from './entities/biometric-data.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BiometricData])],
  controllers: [BiometricsController],
  providers: [BiometricsService],
  exports: [BiometricsService],
})
export class BiometricsModule {}
