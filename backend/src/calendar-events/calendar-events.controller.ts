import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CalendarEventsService } from './calendar-events.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Calendar Events')
@Controller('calendar-events')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CalendarEventsController {
  constructor(private readonly calendarEventsService: CalendarEventsService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener eventos del calendario por equipo/categoría' })
  findAll(@Query('teamId') teamId: string) {
    return this.calendarEventsService.findAllByTeam(+teamId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener evento del calendario por ID' })
  findOne(@Param('id') id: string) {
    return this.calendarEventsService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear nuevo evento en el calendario' })
  create(@Body() createDto: any) {
    return this.calendarEventsService.create(createDto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar evento del calendario' })
  update(@Param('id') id: string, @Body() updateDto: any) {
    return this.calendarEventsService.update(+id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar evento del calendario' })
  remove(@Param('id') id: string) {
    return this.calendarEventsService.remove(+id);
  }

  @Patch(':id/toggle')
  @ApiOperation({ summary: 'Alternar estado completado del evento' })
  toggleCompleted(@Param('id') id: string, @Body() completionData: any) {
    return this.calendarEventsService.toggleCompleted(+id, completionData);
  }
}
