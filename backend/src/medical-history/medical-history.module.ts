import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedicalHistoryService } from './medical-history.service';
import { MedicalHistoryController } from './medical-history.controller';
import { MedicalRecord } from './entities/medical-record.entity';
import { InjuryProgress } from './entities/injury-progress.entity';
import { Athlete } from '../athletes/entities/athlete.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MedicalRecord, InjuryProgress, Athlete])],
  controllers: [MedicalHistoryController],
  providers: [MedicalHistoryService],
  exports: [MedicalHistoryService],
})
export class MedicalHistoryModule {}
