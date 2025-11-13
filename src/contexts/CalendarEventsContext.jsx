import React, { createContext, useContext, useState, useEffect } from 'react';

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

  const [calendarEvents, setCalendarEvents] = useState(loadEventsFromStorage);
  const [activityTypes, setActivityTypes] = useState(loadActivityTypesFromStorage);

  useEffect(() => {
    localStorage.setItem('calendarEvents', JSON.stringify(calendarEvents));
  }, [calendarEvents]);

  useEffect(() => {
    localStorage.setItem('calendarActivityTypes', JSON.stringify(activityTypes));
  }, [activityTypes]);

  const updateEvents = (newEvents) => {
    setCalendarEvents(newEvents);
  };

  const addEvent = (dateKey, event) => {
    setCalendarEvents(prev => ({
      ...prev,
      [dateKey]: [...(prev[dateKey] || []), event]
    }));
  };

  const updateEvent = (dateKey, eventId, updatedEvent) => {
    setCalendarEvents(prev => ({
      ...prev,
      [dateKey]: prev[dateKey].map(e => 
        e.id === eventId ? { ...e, ...updatedEvent } : e
      )
    }));
  };

  const deleteEvent = (dateKey, eventId) => {
    setCalendarEvents(prev => {
      const newEvents = { ...prev };
      newEvents[dateKey] = newEvents[dateKey].filter(e => e.id !== eventId);
      if (newEvents[dateKey].length === 0) {
        delete newEvents[dateKey];
      }
      return newEvents;
    });
  };

  const toggleEventCompleted = (dateKey, eventId, completionData = null) => {
    setCalendarEvents(prev => ({
      ...prev,
      [dateKey]: prev[dateKey].map(e => {
        if (e.id === eventId) {
          const newCompleted = !e.completed;
          if (newCompleted && completionData) {
            // Cuando se marca como completada, agregar observaciones y nivel de cansancio
            return { 
              ...e, 
              completed: newCompleted,
              completionObservations: completionData.observations || '',
              fatigueLevel: completionData.fatigueLevel || null,
              completedAt: new Date().toISOString()
            };
          } else {
            // Cuando se desmarca, mantener los datos pero cambiar el estado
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

