import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BiometricsService } from './biometrics.service';
import { CreateBiometricDataDto } from './dto/create-biometric-data.dto';
import { UpdateBiometricDataDto } from './dto/update-biometric-data.dto';
import { SyncDeviceDataDto } from './dto/sync-device-data.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Biometrics')
@Controller('biometrics')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BiometricsController {
  constructor(private readonly biometricsService: BiometricsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevos datos biométricos' })
  create(@Body() createBiometricDataDto: CreateBiometricDataDto) {
    return this.biometricsService.create(createBiometricDataDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los datos biométricos' })
  findAll(@Query('athleteId') athleteId?: string) {
    if (athleteId) {
      return this.biometricsService.findByAthlete(+athleteId);
    }
    return this.biometricsService.findAll();
  }

  @Get('latest/:athleteId')
  @ApiOperation({ summary: 'Obtener los datos biométricos más recientes de un deportista' })
  getLatestByAthlete(@Param('athleteId') athleteId: string) {
    return this.biometricsService.getLatestByAthlete(+athleteId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener datos biométricos por ID' })
  findOne(@Param('id') id: string) {
    return this.biometricsService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar datos biométricos' })
  update(@Param('id') id: string, @Body() updateBiometricDataDto: UpdateBiometricDataDto) {
    return this.biometricsService.update(+id, updateBiometricDataDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar datos biométricos' })
  remove(@Param('id') id: string) {
    return this.biometricsService.remove(+id);
  }

  @Post('sync-device')
  @ApiOperation({ summary: 'Sincronizar datos desde un dispositivo Android/Google Fit' })
  syncDeviceData(@Body() syncDeviceDataDto: SyncDeviceDataDto) {
    return this.biometricsService.syncDeviceData(syncDeviceDataDto);
  }

  @Get('sleep/:athleteId')
  @ApiOperation({ summary: 'Obtener datos de sueño de un deportista' })
  getSleepData(@Param('athleteId') athleteId: string, @Query('days') days?: string) {
    const daysCount = days ? parseInt(days, 10) : 7;
    return this.biometricsService.getSleepData(+athleteId, daysCount);
  }

  @Get('activity/:athleteId')
  @ApiOperation({ summary: 'Obtener datos de actividad de un deportista' })
  getActivityData(@Param('athleteId') athleteId: string, @Query('days') days?: string) {
    const daysCount = days ? parseInt(days, 10) : 7;
    return this.biometricsService.getActivityData(+athleteId, daysCount);
  }
}
