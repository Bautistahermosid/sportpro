import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MatchesService } from './matches.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Matches')
@Controller('matches')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Get('team/:teamId/upcoming')
  @ApiOperation({ summary: 'Obtener próximos partidos de un equipo' })
  getUpcoming(@Param('teamId') teamId: string) {
    return this.matchesService.findUpcomingByTeam(+teamId);
  }

  @Get('team/:teamId/recent')
  @ApiOperation({ summary: 'Obtener partidos recientes de un equipo' })
  getRecent(@Param('teamId') teamId: string) {
    return this.matchesService.findRecentByTeam(+teamId);
  }

  @Get('team/:teamId/stats')
  @ApiOperation({ summary: 'Obtener estadísticas acumuladas de un equipo' })
  getTeamStats(@Param('teamId') teamId: string) {
    return this.matchesService.getTeamStats(+teamId);
  }

  @Get('team/:teamId/performance')
  @ApiOperation({ summary: 'Obtener datos de rendimiento histórico para gráficos' })
  getPerformance(@Param('teamId') teamId: string) {
    return this.matchesService.getPerformanceData(+teamId);
  }

  @Post()
  @ApiOperation({ summary: 'Registrar nuevo partido' })
  create(@Body() createDto: any) {
    return this.matchesService.create(createDto);
  }

  @Post(':id/stats')
  @ApiOperation({ summary: 'Registrar estadísticas de jugadores para un partido' })
  saveStats(@Param('id') id: string, @Body() statsDto: any[]) {
    return this.matchesService.saveStats(+id, statsDto);
  }
}
