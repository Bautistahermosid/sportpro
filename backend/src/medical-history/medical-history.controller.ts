import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MedicalHistoryService } from './medical-history.service';
import { CreateMedicalRecordDto } from './dto/create-medical-record.dto';
import { UpdateMedicalRecordDto } from './dto/update-medical-record.dto';
import { CreateInjuryProgressDto } from './dto/create-injury-progress.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Medical History')
@Controller('medical-history')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MedicalHistoryController {
  constructor(private readonly medicalHistoryService: MedicalHistoryService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo registro médico' })
  create(@Body() createMedicalRecordDto: CreateMedicalRecordDto) {
    return this.medicalHistoryService.create(createMedicalRecordDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los registros médicos' })
  findAll(@Query('athleteId') athleteId?: string) {
    if (athleteId) {
      return this.medicalHistoryService.findByAthlete(+athleteId);
    }
    return this.medicalHistoryService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener registro médico por ID' })
  findOne(@Param('id') id: string) {
    return this.medicalHistoryService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar registro médico' })
  update(@Param('id') id: string, @Body() updateMedicalRecordDto: UpdateMedicalRecordDto) {
    return this.medicalHistoryService.update(+id, updateMedicalRecordDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar registro médico' })
  remove(@Param('id') id: string) {
    return this.medicalHistoryService.remove(+id);
  }

  @Post(':id/progress')
  @ApiOperation({ summary: 'Agregar progreso a una lesión' })
  addProgress(@Param('id') id: string, @Body() createInjuryProgressDto: CreateInjuryProgressDto) {
    return this.medicalHistoryService.addProgress(+id, createInjuryProgressDto);
  }

  @Get(':id/progress')
  @ApiOperation({ summary: 'Obtener progreso de una lesión' })
  getProgress(@Param('id') id: string) {
    return this.medicalHistoryService.getProgressByRecord(+id);
  }
}
