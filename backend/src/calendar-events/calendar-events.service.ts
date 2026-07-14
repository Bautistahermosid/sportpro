import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CalendarEvent } from './entities/calendar-event.entity';

@Injectable()
export class CalendarEventsService {
  constructor(
    @InjectRepository(CalendarEvent)
    private readonly calendarEventRepository: Repository<CalendarEvent>,
  ) {}

  async findAllByTeam(teamId: number): Promise<CalendarEvent[]> {
    return this.calendarEventRepository.find({
      where: { teamId },
      order: { eventDate: 'ASC', eventTime: 'ASC' },
    });
  }

  async findOne(id: number): Promise<CalendarEvent> {
    const event = await this.calendarEventRepository.findOne({ where: { id } });
    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }
    return event;
  }

  async create(createDto: any): Promise<CalendarEvent> {
    const newEvent = this.calendarEventRepository.create(createDto as CalendarEvent);
    return this.calendarEventRepository.save(newEvent);
  }

  async update(id: number, updateDto: any): Promise<CalendarEvent> {
    const event = await this.findOne(id);
    Object.assign(event, updateDto);
    return this.calendarEventRepository.save(event);
  }

  async remove(id: number): Promise<void> {
    const event = await this.findOne(id);
    await this.calendarEventRepository.remove(event);
  }

  async toggleCompleted(id: number, completionData: any): Promise<CalendarEvent> {
    const event = await this.findOne(id);
    event.completed = !event.completed;
    if (event.completed && completionData) {
      event.notes = completionData.observations || event.notes;
    }
    return this.calendarEventRepository.save(event);
  }
}
