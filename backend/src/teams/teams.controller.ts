import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('teams')
@Controller('teams')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo equipo' })
  @ApiResponse({ status: 201, description: 'Equipo creado exitosamente' })
  create(@Body() createTeamDto: CreateTeamDto, @Request() req) {
    const clubId = req.user?.clubId;
    return this.teamsService.create(createTeamDto, clubId);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los equipos' })
  @ApiResponse({ status: 200, description: 'Lista de equipos' })
  findAll(@Request() req) {
    const clubId = req.user?.clubId;
    return this.teamsService.findAll(clubId);
  }

  @Get('location/:location')
  @ApiOperation({ summary: 'Obtener equipos por ubicación' })
  @ApiResponse({ status: 200, description: 'Lista de equipos filtrados por ubicación' })
  findByLocation(@Param('location') location: string) {
    return this.teamsService.findByLocation(location);
  }

  @Get('coach/:coachId')
  @ApiOperation({ summary: 'Obtener equipos de un entrenador' })
  @ApiResponse({ status: 200, description: 'Lista de equipos del entrenador' })
  findByCoach(@Param('coachId', ParseIntPipe) coachId: number) {
    return this.teamsService.findByCoachId(coachId);
  }

  @Get('club/:clubId')
  @ApiOperation({ summary: 'Obtener equipos de un club' })
  @ApiResponse({ status: 200, description: 'Lista de equipos del club' })
  findByClub(@Param('clubId', ParseIntPipe) clubId: number, @Request() req) {
    const userClubId = req.user?.clubId;
    const targetClubId = userClubId ? userClubId : clubId;
    return this.teamsService.findByClubId(targetClubId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un equipo por ID' })
  @ApiResponse({ status: 200, description: 'Equipo encontrado' })
  @ApiResponse({ status: 404, description: 'Equipo no encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    const clubId = req.user?.clubId;
    return this.teamsService.findOne(id, clubId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un equipo' })
  @ApiResponse({ status: 200, description: 'Equipo actualizado exitosamente' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateTeamDto: UpdateTeamDto, @Request() req) {
    const clubId = req.user?.clubId;
    return this.teamsService.update(id, updateTeamDto, clubId);
  }

  @Post(':id/coaches/:coachId')
  @ApiOperation({ summary: 'Asignar un entrenador a un equipo' })
  @ApiResponse({ status: 200, description: 'Entrenador asignado exitosamente' })
  assignCoach(
    @Param('id', ParseIntPipe) id: number,
    @Param('coachId', ParseIntPipe) coachId: number,
  ) {
    return this.teamsService.assignCoach(id, coachId);
  }

  @Delete(':id/coaches/:coachId')
  @ApiOperation({ summary: 'Remover un entrenador de un equipo' })
  @ApiResponse({ status: 200, description: 'Entrenador removido exitosamente' })
  removeCoach(
    @Param('id', ParseIntPipe) id: number,
    @Param('coachId', ParseIntPipe) coachId: number,
  ) {
    return this.teamsService.removeCoach(id, coachId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un equipo' })
  @ApiResponse({ status: 200, description: 'Equipo eliminado exitosamente' })
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    const clubId = req.user?.clubId;
    return this.teamsService.remove(id, clubId);
  }
}

