import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PassMapService } from './pass-map.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Pass Map')
@Controller('pass-map')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PassMapController {
  constructor(private readonly passMapService: PassMapService) {}

  @Get('match/:matchId')
  @ApiOperation({ summary: 'Obtener todos los eventos del mapa de pases de un partido' })
  findByMatch(@Param('matchId') matchId: string) {
    return this.passMapService.findByMatch(+matchId);
  }

  @Post()
  @ApiOperation({ summary: 'Registrar un evento individual en el mapa de pases' })
  create(@Body() createDto: any) {
    return this.passMapService.create(createDto);
  }

  @Post('batch')
  @ApiOperation({ summary: 'Registrar múltiples eventos en el mapa de pases' })
  createMany(@Body() eventsDto: any[]) {
    return this.passMapService.createMany(eventsDto);
  }

  @Delete('match/:matchId')
  @ApiOperation({ summary: 'Limpiar todos los eventos del mapa de pases de un partido' })
  clearMatch(@Param('matchId') matchId: string) {
    return this.passMapService.clearMatchData(+matchId);
  }
}
