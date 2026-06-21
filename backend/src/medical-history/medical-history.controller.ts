import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Request } from '@nestjs/common';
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
  create(@Body() createMedicalRecordDto: CreateMedicalRecordDto, @Request() req) {
    const clubId = req.user?.clubId;
    return this.medicalHistoryService.create(createMedicalRecordDto, clubId);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los registros médicos' })
  findAll(@Request() req, @Query('athleteId') athleteId?: string) {
    const clubId = req.user?.clubId;
    if (athleteId) {
      return this.medicalHistoryService.findByAthlete(+athleteId, clubId);
    }
    return this.medicalHistoryService.findAll(clubId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener registro médico por ID' })
  findOne(@Param('id') id: string, @Request() req) {
    const clubId = req.user?.clubId;
    return this.medicalHistoryService.findOne(+id, clubId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar registro médico' })
  update(@Param('id') id: string, @Body() updateMedicalRecordDto: UpdateMedicalRecordDto, @Request() req) {
    const clubId = req.user?.clubId;
    return this.medicalHistoryService.update(+id, updateMedicalRecordDto, clubId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar registro médico' })
  remove(@Param('id') id: string, @Request() req) {
    const clubId = req.user?.clubId;
    return this.medicalHistoryService.remove(+id, clubId);
  }

  @Post(':id/progress')
  @ApiOperation({ summary: 'Agregar progreso a una lesión' })
  addProgress(@Param('id') id: string, @Body() createInjuryProgressDto: CreateInjuryProgressDto, @Request() req) {
    const clubId = req.user?.clubId;
    return this.medicalHistoryService.addProgress(+id, createInjuryProgressDto, clubId);
  }

  @Get(':id/progress')
  @ApiOperation({ summary: 'Obtener progreso de una lesión' })
  getProgress(@Param('id') id: string, @Request() req) {
    const clubId = req.user?.clubId;
    return this.medicalHistoryService.getProgressByRecord(+id, clubId);
  }
}
