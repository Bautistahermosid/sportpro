import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import calendarService from '../services/calendarService';

const CalendarEventsContext = createContext();

export const useCalendarEvents = () => {
  const context = useContext(CalendarEventsContext);
  if (!context) {
    throw new Error('useCalendarEvents debe usarse dentro de CalendarEventsProvider');
  }
  return context;
};

const DEFAULT_ACTIVITY_TYPES = [
  { id: 'running', value: 'running', label: 'Running', emoji: '🏃', color: '#3b82f6' },
  { id: 'strength', value: 'strength', label: 'Fuerza', emoji: '💪', color: '#8b5cf6' },
  { id: 'cycling', value: 'cycling', label: 'Ciclismo', emoji: '🚴', color: '#22c55e' },
  { id: 'swimming', value: 'swimming', label: 'Natación', emoji: '🏊', color: '#06b6d4' },
  { id: 'recovery', value: 'recovery', label: 'Recuperación', emoji: '🧘', color: '#facc15' },
  { id: 'flexibility', value: 'flexibility', label: 'Flexibilidad', emoji: '🤸', color: '#ec4899' },
  { id: 'competition', value: 'competition', label: 'Competencia', emoji: '🏆', color: '#ef4444' },
];

export const CalendarEventsProvider = ({ children }) => {
  const loadEventsFromStorage = () => {
    const saved = localStorage.getItem('calendarEvents');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        Object.keys(parsed).forEach(dateKey => {
          parsed[dateKey] = parsed[dateKey].map(event => ({
            assignedTo: 'Todos',
            ...event,
          }));
        });
        return parsed;
      } catch (e) {
        console.error('Error loading events from storage:', e);
      }
    }
    return {
      '2025-10-15': [
        { id: 1, title: 'Carrera Larga', time: '07:00', duration: '90 min', type: 'running', intensity: 'media', completed: true, notes: 'Excelente sesión', assignedTo: 'Todos' },
      ],
      '2025-10-16': [
        { id: 2, title: 'Entrenamiento de Fuerza', time: '18:00', duration: '60 min', type: 'strength', intensity: 'alta', completed: true, assignedTo: 'Todos' },
      ],
      '2025-10-17': [
        { id: 3, title: 'Descanso Activo', time: '10:00', duration: '30 min', type: 'recovery', intensity: 'baja', completed: true, assignedTo: 'Todos' },
      ],
      '2025-10-18': [
        { id: 4, title: 'Intervalos 400m', time: '06:30', duration: '45 min', type: 'running', intensity: 'alta', completed: true, assignedTo: 'Todos' },
        { id: 5, title: 'Yoga', time: '19:00', duration: '45 min', type: 'flexibility', intensity: 'baja', completed: true, assignedTo: 'Todos' },
      ],
      '2025-10-19': [
        { id: 6, title: 'Ciclismo', time: '08:00', duration: '120 min', type: 'cycling', intensity: 'media', completed: true, assignedTo: 'Todos' },
      ],
      '2025-10-20': [
        { id: 7, title: 'Natación Técnica', time: '07:00', duration: '60 min', type: 'swimming', intensity: 'media', completed: true, assignedTo: 'Todos' },
      ],
      '2025-10-21': [
        { id: 8, title: 'Trail Running', time: '09:00', duration: '75 min', type: 'running', intensity: 'alta', completed: true, assignedTo: 'Todos' },
      ],
      '2025-10-23': [
        { id: 9, title: 'Intervalos Sprint', time: '07:00', duration: '45 min', type: 'running', intensity: 'alta', completed: false, assignedTo: 'Todos' },
      ],
      '2025-10-24': [
        { id: 10, title: 'Recuperación Activa', time: '18:00', duration: '30 min', type: 'recovery', intensity: 'baja', completed: false, assignedTo: 'Todos' },
      ],
      '2025-10-25': [
        { id: 11, title: 'Fuerza General', time: '08:00', duration: '60 min', type: 'strength', intensity: 'media', completed: false, assignedTo: 'Todos' },
        { id: 12, title: 'Core', time: '20:00', duration: '30 min', type: 'strength', intensity: 'media', completed: false, assignedTo: 'Todos' },
      ],
      '2025-10-26': [
        { id: 13, title: 'Carrera Media', time: '07:00', duration: '60 min', type: 'running', intensity: 'media', completed: false, assignedTo: 'Todos' },
      ],
      '2025-10-28': [
        { id: 14, title: 'Ciclismo HIIT', time: '06:30', duration: '50 min', type: 'cycling', intensity: 'alta', completed: false, assignedTo: 'Todos' },
      ],
      '2025-10-29': [
        { id: 15, title: 'Natación Resistencia', time: '07:00', duration: '75 min', type: 'swimming', intensity: 'media', completed: false, assignedTo: 'Todos' },
      ],
      '2025-10-30': [
        { id: 16, title: 'Competencia 10K', time: '09:00', duration: '45 min', type: 'competition', intensity: 'alta', completed: false, assignedTo: 'Todos' },
      ],
    };
  };

  const loadActivityTypesFromStorage = () => {
    const saved = localStorage.getItem('calendarActivityTypes');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (error) {
        console.error('Error loading activity types from storage:', error);
      }
    }
    return DEFAULT_ACTIVITY_TYPES;
  };

  const { selectedTeam } = useAuth();
  const [calendarEvents, setCalendarEvents] = useState({});
  const [activityTypes, setActivityTypes] = useState(loadActivityTypesFromStorage);
  const [isLoading, setIsLoading] = useState(false);

  // Agrupar eventos por fecha
  const groupEventsByDate = (eventsList) => {
    const grouped = {};
    eventsList.forEach(event => {
      const dateKey = event.eventDate;
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push({
        id: event.id,
        title: event.title,
        time: event.eventTime ? event.eventTime.substring(0, 5) : '00:00',
        duration: `${event.durationMin} min`,
        type: event.type,
        intensity: event.intensity,
        completed: event.completed,
        notes: event.notes || '',
        assignedTo: 'Todos'
      });
    });
    return grouped;
  };

  // Cargar eventos desde la BDD cuando cambia el equipo seleccionado
  useEffect(() => {
    const fetchEvents = async () => {
      if (!selectedTeam?.id) {
        setCalendarEvents(loadEventsFromStorage());
        return;
      }
      setIsLoading(true);
      try {
        const eventsList = await calendarService.getEvents(selectedTeam.id);
        setCalendarEvents(groupEventsByDate(eventsList));
      } catch (error) {
        console.error('Error al cargar eventos de la BDD, usando local:', error);
        setCalendarEvents(loadEventsFromStorage());
      } finally {
        setIsLoading(false);
      }
    };

    fetchEvents();
  }, [selectedTeam]);

  useEffect(() => {
    localStorage.setItem('calendarActivityTypes', JSON.stringify(activityTypes));
  }, [activityTypes]);

  const updateEvents = (newEvents) => {
    setCalendarEvents(newEvents);
  };

  const addEvent = async (dateKey, event) => {
    if (selectedTeam?.id) {
      try {
        const durationMin = parseInt(event.duration) || 60;
        const apiEvent = await calendarService.createEvent({
          teamId: selectedTeam.id,
          title: event.title,
          eventDate: dateKey,
          eventTime: `${event.time}:00`,
          durationMin,
          type: event.type,
          intensity: event.intensity || 'medium',
          notes: event.notes || '',
          completed: false
        });

        setCalendarEvents(prev => ({
          ...prev,
          [dateKey]: [...(prev[dateKey] || []), {
            ...event,
            id: apiEvent.id
          }]
        }));
        return;
      } catch (error) {
        console.error('Error al guardar evento en BDD, guardando local:', error);
      }
    }

    setCalendarEvents(prev => ({
      ...prev,
      [dateKey]: [...(prev[dateKey] || []), { ...event, id: Date.now() }]
    }));
  };

  const updateEvent = async (dateKey, eventId, updatedEvent) => {
    if (selectedTeam?.id && typeof eventId === 'number') {
      try {
        const durationMin = updatedEvent.duration ? (parseInt(updatedEvent.duration) || 60) : undefined;
        await calendarService.updateEvent(eventId, {
          title: updatedEvent.title,
          eventDate: dateKey,
          eventTime: updatedEvent.time ? `${updatedEvent.time}:00` : undefined,
          durationMin,
          type: updatedEvent.type,
          intensity: updatedEvent.intensity,
          notes: updatedEvent.notes
        });
      } catch (error) {
        console.error('Error al actualizar evento en BDD:', error);
      }
    }

    setCalendarEvents(prev => ({
      ...prev,
      [dateKey]: prev[dateKey].map(e => 
        e.id === eventId ? { ...e, ...updatedEvent } : e
      )
    }));
  };

  const deleteEvent = async (dateKey, eventId) => {
    if (selectedTeam?.id && typeof eventId === 'number') {
      try {
        await calendarService.deleteEvent(eventId);
      } catch (error) {
        console.error('Error al eliminar evento de BDD:', error);
      }
    }

    setCalendarEvents(prev => {
      const newEvents = { ...prev };
      newEvents[dateKey] = newEvents[dateKey].filter(e => e.id !== eventId);
      if (newEvents[dateKey].length === 0) {
        delete newEvents[dateKey];
      }
      return newEvents;
    });
  };

  const toggleEventCompleted = async (dateKey, eventId, completionData = null) => {
    if (selectedTeam?.id && typeof eventId === 'number') {
      try {
        await calendarService.toggleEventCompleted(eventId, completionData);
      } catch (error) {
        console.error('Error al cambiar estado de evento en BDD:', error);
      }
    }

    setCalendarEvents(prev => ({
      ...prev,
      [dateKey]: prev[dateKey].map(e => {
        if (e.id === eventId) {
          const newCompleted = !e.completed;
          if (newCompleted && completionData) {
            return { 
              ...e, 
              completed: newCompleted,
              completionObservations: completionData.observations || '',
              fatigueLevel: completionData.fatigueLevel || null,
              completedAt: new Date().toISOString()
            };
          } else {
            return { ...e, completed: newCompleted };
          }
        }
        return e;
      })
    }));
  };

  const addActivityType = (type) => {
    setActivityTypes(prev => [...prev, type]);
  };

  const updateActivityType = (typeId, updates) => {
    setActivityTypes(prev => prev.map(type => 
      type.id === typeId ? { ...type, ...updates } : type
    ));
  };

  const deleteActivityType = (typeId) => {
    setActivityTypes(prev => prev.filter(type => type.id !== typeId));
  };

  const value = {
    calendarEvents,
    activityTypes,
    isLoading,
    updateEvents,
    addEvent,
    updateEvent,
    deleteEvent,
    toggleEventCompleted,
    addActivityType,
    updateActivityType,
    deleteActivityType,
  };

  return (
    <CalendarEventsContext.Provider value={value}>
      {children}
    </CalendarEventsContext.Provider>
  );
};

