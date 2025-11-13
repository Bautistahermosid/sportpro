import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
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
  create(@Body() createAthleteDto: CreateAthleteDto) {
    return this.athletesService.create(createAthleteDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los deportistas' })
  findAll(@Query('userId') userId?: string) {
    if (userId) {
      return this.athletesService.findByUserId(+userId);
    }
    return this.athletesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener deportista por ID' })
  findOne(@Param('id') id: string) {
    return this.athletesService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar deportista' })
  update(@Param('id') id: string, @Body() updateAthleteDto: UpdateAthleteDto) {
    return this.athletesService.update(+id, updateAthleteDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar deportista' })
  remove(@Param('id') id: string) {
    return this.athletesService.remove(+id);
  }
}
