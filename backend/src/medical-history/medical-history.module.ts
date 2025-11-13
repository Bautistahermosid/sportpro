import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedicalHistoryService } from './medical-history.service';
import { MedicalHistoryController } from './medical-history.controller';
import { MedicalRecord } from './entities/medical-record.entity';
import { InjuryProgress } from './entities/injury-progress.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MedicalRecord, InjuryProgress])],
  controllers: [MedicalHistoryController],
  providers: [MedicalHistoryService],
  exports: [MedicalHistoryService],
})
export class MedicalHistoryModule {}
