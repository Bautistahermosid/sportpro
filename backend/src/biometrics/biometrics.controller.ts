import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Request } from '@nestjs/common';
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
  create(@Body() createBiometricDataDto: CreateBiometricDataDto, @Request() req) {
    const clubId = req.user?.clubId;
    return this.biometricsService.create(createBiometricDataDto, clubId);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los datos biométricos' })
  findAll(@Request() req, @Query('athleteId') athleteId?: string) {
    const clubId = req.user?.clubId;
    if (athleteId) {
      return this.biometricsService.findByAthlete(+athleteId, clubId);
    }
    return this.biometricsService.findAll(clubId);
  }

  @Get('latest/:athleteId')
  @ApiOperation({ summary: 'Obtener los datos biométricos más recientes de un deportista' })
  getLatestByAthlete(@Param('athleteId') athleteId: string, @Request() req) {
    const clubId = req.user?.clubId;
    return this.biometricsService.getLatestByAthlete(+athleteId, clubId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener datos biométricos por ID' })
  findOne(@Param('id') id: string, @Request() req) {
    const clubId = req.user?.clubId;
    return this.biometricsService.findOne(+id, clubId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar datos biométricos' })
  update(@Param('id') id: string, @Body() updateBiometricDataDto: UpdateBiometricDataDto, @Request() req) {
    const clubId = req.user?.clubId;
    return this.biometricsService.update(+id, updateBiometricDataDto, clubId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar datos biométricos' })
  remove(@Param('id') id: string, @Request() req) {
    const clubId = req.user?.clubId;
    return this.biometricsService.remove(+id, clubId);
  }

  @Post('sync-device')
  @ApiOperation({ summary: 'Sincronizar datos desde un dispositivo Android/Google Fit' })
  syncDeviceData(@Body() syncDeviceDataDto: SyncDeviceDataDto, @Request() req) {
    const clubId = req.user?.clubId;
    return this.biometricsService.syncDeviceData(syncDeviceDataDto, clubId);
  }

  @Get('sleep/:athleteId')
  @ApiOperation({ summary: 'Obtener datos de sueño de un deportista' })
  getSleepData(@Param('athleteId') athleteId: string, @Request() req, @Query('days') days?: string) {
    const clubId = req.user?.clubId;
    const daysCount = days ? parseInt(days, 10) : 7;
    return this.biometricsService.getSleepData(+athleteId, daysCount, clubId);
  }

  @Get('activity/:athleteId')
  @ApiOperation({ summary: 'Obtener datos de actividad de un deportista' })
  getActivityData(@Param('athleteId') athleteId: string, @Request() req, @Query('days') days?: string) {
    const clubId = req.user?.clubId;
    const daysCount = days ? parseInt(days, 10) : 7;
    return this.biometricsService.getActivityData(+athleteId, daysCount, clubId);
  }
}
