import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ClubsService } from './clubs.service';
import { CreateClubDto } from './dto/create-club.dto';
import { UpdateClubDto } from './dto/update-club.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Clubs')
@Controller('clubs')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ClubsController {
  constructor(private readonly clubsService: ClubsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo club' })
  create(@Body() createClubDto: CreateClubDto) {
    return this.clubsService.create(createClubDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los clubes' })
  findAll() {
    return this.clubsService.findAll();
  }

  @Get('active')
  @ApiOperation({ summary: 'Obtener clubes activos' })
  findActive() {
    return this.clubsService.findActive();
  }

  @Get('location/:location')
  @ApiOperation({ summary: 'Obtener clubes por ubicación' })
  findByLocation(@Param('location') location: string) {
    return this.clubsService.findByLocation(location);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener club por ID' })
  findOne(@Param('id') id: string) {
    return this.clubsService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar club' })
  update(@Param('id') id: string, @Body() updateClubDto: UpdateClubDto) {
    return this.clubsService.update(+id, updateClubDto);
  }

  @Patch(':id/toggle-active')
  @ApiOperation({ summary: 'Activar/desactivar club' })
  toggleActive(@Param('id') id: string) {
    return this.clubsService.toggleActive(+id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar club' })
  remove(@Param('id') id: string) {
    return this.clubsService.remove(+id);
  }
}
