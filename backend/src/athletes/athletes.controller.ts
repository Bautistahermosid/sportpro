import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AthletesService } from './athletes.service';
import { CreateAthleteDto } from './dto/create-athlete.dto';
import { UpdateAthleteDto } from './dto/update-athlete.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Athletes')
@Controller('athletes')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AthletesController {
  constructor(private readonly athletesService: AthletesService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo deportista' })
  create(@Body() createAthleteDto: CreateAthleteDto, @Request() req) {
    const clubId = req.user?.clubId;
    return this.athletesService.create(createAthleteDto, clubId);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los deportistas' })
  findAll(@Request() req, @Query('userId') userId?: string) {
    const clubId = req.user?.clubId;
    if (userId) {
      return this.athletesService.findByUserId(+userId, clubId);
    }
    return this.athletesService.findAll(clubId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener deportista por ID' })
  findOne(@Param('id') id: string, @Request() req) {
    const clubId = req.user?.clubId;
    return this.athletesService.findOne(+id, clubId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar deportista' })
  update(@Param('id') id: string, @Body() updateAthleteDto: UpdateAthleteDto, @Request() req) {
    const clubId = req.user?.clubId;
    return this.athletesService.update(+id, updateAthleteDto, clubId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar deportista' })
  remove(@Param('id') id: string, @Request() req) {
    const clubId = req.user?.clubId;
    return this.athletesService.remove(+id, clubId);
  }
}
