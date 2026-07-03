import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Calendar, Zap, Target, Flame, Plus, X, Edit2, Trash2, CheckCircle, Circle, Filter, Download, Upload, Search, Users, Palette, Trash } from 'lucide-react';
import { useCalendarEvents } from '../contexts/CalendarEventsContext';

const CalendarView = ({ addEventRequest, onAddEventHandled, viewEventRequest, onViewEventHandled }) => {
  const {
    calendarEvents,
    activityTypes,
    updateEvents,
    updateEvent,
    deleteEvent,
    toggleEventCompleted,
    addActivityType,
    updateActivityType,
    deleteActivityType,
  } = useCalendarEvents();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showEditEventModal, setShowEditEventModal] = useState(false);
  const [newEventDate, setNewEventDate] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [filterType, setFilterType] = useState('all'); // 'all' o tipo específico
  const [searchQuery, setSearchQuery] = useState('');
  const [athleteFilter, setAthleteFilter] = useState('all');
  const [showTypeManager, setShowTypeManager] = useState(false);
  const [typeForm, setTypeForm] = useState({ label: '', emoji: '', color: '#3b82f6' });
  const [editingTypeId, setEditingTypeId] = useState(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completingEvent, setCompletingEvent] = useState(null);
  const [completionForm, setCompletionForm] = useState({ observations: '', fatigueLevel: '' });

  const getTypeMeta = (typeValue) => {
    const found = activityTypes.find(t => t.value === typeValue);
    if (found) return found;
    return { emoji: '📌', label: typeValue || 'Sin tipo', color: '#6b7280', value: typeValue || 'unknown', id: typeValue || 'unknown' };
  };

  const athleteOptions = useMemo(() => {
    const set = new Set();
    Object.values(calendarEvents).forEach(events => {
      events.forEach(event => {
        const assigned = event.assignedTo || 'Todos';
        if (assigned && assigned !== 'Todos') {
          set.add(assigned);
        }
      });
    });
    return ['all', ...Array.from(set)];
  }, [calendarEvents]);

  // Funciones del calendario
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    return { daysInMonth, startingDayOfWeek, year, month };
  };

  const formatDateKey = (year, month, day) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const getEventsForDate = (year, month, day) => {
    const dateKey = formatDateKey(year, month, day);
    return calendarEvents[dateKey] || [];
  };

  const handleAddEvent = (year, month, day) => {
    const dateKey = formatDateKey(year, month, day);
    setNewEventDate({ year, month, day, dateKey });
    setShowAddEventModal(true);
  };

  const saveNewEvent = (eventData) => {
    const dateKey = newEventDate.dateKey;
    const newEvent = {
      id: Date.now(), // ID único basado en timestamp
      ...eventData,
      completed: false
    };

    updateEvents({
      ...calendarEvents,
      [dateKey]: [...(calendarEvents[dateKey] || []), newEvent]
    });

    setShowAddEventModal(false);
    setNewEventDate(null);
  };

  const handleEditEvent = (event, dateKey) => {
    setEditingEvent({ event, dateKey });
    setShowEditEventModal(true);
  };

  const saveEditedEvent = (eventData) => {
    const { event, dateKey } = editingEvent;
    updateEvent(dateKey, event.id, eventData);
    setShowEditEventModal(false);
    setEditingEvent(null);
  };

  const handleDeleteEvent = (eventId, dateKey) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta actividad?')) {
      deleteEvent(dateKey, eventId);
    }
  };

  const handleToggleEventCompleted = (eventId, dateKey) => {
    // Obtener el evento actual
    const event = calendarEvents[dateKey]?.find(e => e.id === eventId);
    if (event && !event.completed) {
      // Si no está completada, mostrar modal para pedir observaciones y nivel de cansancio
      setCompletingEvent({ eventId, dateKey, event });
      setCompletionForm({ observations: '', fatigueLevel: '' });
      setShowCompleteModal(true);
    } else {
      // Si ya está completada, simplemente desmarcarla
      toggleEventCompleted(dateKey, eventId);
    }
  };

  const handleCompleteEvent = () => {
    if (!completingEvent) return;
    
    if (!completionForm.fatigueLevel) {
      alert('Por favor selecciona un nivel de cansancio');
      return;
    }

    toggleEventCompleted(
      completingEvent.dateKey, 
      completingEvent.eventId, 
      {
        observations: completionForm.observations,
        fatigueLevel: completionForm.fatigueLevel
      }
    );

    setShowCompleteModal(false);
    setCompletingEvent(null);
    setCompletionForm({ observations: '', fatigueLevel: '' });
    
    // Opcional: mostrar mensaje de éxito
    // Puedes agregar una notificación aquí si lo deseas
  };

  useEffect(() => {
    if (!addEventRequest) return;

    const targetDate = addEventRequest.date ? new Date(addEventRequest.date) : new Date();
    if (Number.isNaN(targetDate.getTime())) {
      if (typeof onAddEventHandled === 'function') {
        onAddEventHandled();
      }
      return;
    }

    const year = targetDate.getFullYear();
    const month = targetDate.getMonth();
    const day = targetDate.getDate();
    const dateKey = formatDateKey(year, month, day);

    setNewEventDate({ year, month, day, dateKey });
    setShowAddEventModal(true);

    if (typeof onAddEventHandled === 'function') {
      onAddEventHandled();
    }
  }, [addEventRequest, onAddEventHandled]);

  // Efecto para abrir un evento específico cuando se solicita desde otro componente
  useEffect(() => {
    if (!viewEventRequest || !viewEventRequest.dateKey || !viewEventRequest.eventId) {
      return;
    }

    const { dateKey, eventId } = viewEventRequest;
    const events = calendarEvents[dateKey];
    if (!events) {
      if (typeof onViewEventHandled === 'function') {
        onViewEventHandled();
      }
      return;
    }

    const event = events.find(e => e.id === eventId);
    if (!event) {
      if (typeof onViewEventHandled === 'function') {
        onViewEventHandled();
      }
      return;
    }

    // Parsear dateKey para obtener día, mes, año
    const [year, month, day] = dateKey.split('-').map(Number);
    
    // Establecer el mes actual al mes del evento para que sea visible
    setCurrentMonth(new Date(year, month - 1, 1));
    
    // Abrir el modal de detalles del evento
    setSelectedDate({ events: [event], day, month: month - 1, year, eventId });
    setShowEventModal(true);

    if (typeof onViewEventHandled === 'function') {
      onViewEventHandled();
    }
  }, [viewEventRequest, calendarEvents, onViewEventHandled]);

  // Calcular estadísticas dinámicas
  const calculateStats = () => {
    const allEvents = Object.values(calendarEvents).flat();
    const totalSessions = allEvents.length;
    const completedSessions = allEvents.filter(e => e.completed).length;
    
    // Calcular horas totales
    const totalMinutes = allEvents.reduce((sum, event) => {
      // Extraer números de la duración (ej: "90 min" -> 90)
      const durationStr = event.duration || '0';
      const duration = parseInt(durationStr.replace(/[^0-9]/g, '')) || 0;
      return sum + duration;
    }, 0);
    const totalHours = (totalMinutes / 60).toFixed(1);

    // Calcular intensidad media
    const intensityValues = { baja: 1, media: 2, alta: 3 };
    const avgIntensity = allEvents.length > 0
      ? (allEvents.reduce((sum, event) => sum + (intensityValues[event.intensity] || 0), 0) / allEvents.length).toFixed(1)
      : 0;

    // Calcular adherencia
    const adherence = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

    return {
      totalSessions,
      totalHours,
      avgIntensity,
      adherence,
      completedSessions
    };
  };

  const stats = calculateStats();

  // Filtrar eventos según búsqueda y filtro
  const getFilteredEvents = (events) => {
    let filtered = events;
    
    if (filterType !== 'all') {
      filtered = filtered.filter(e => e.type === filterType);
    }

    if (athleteFilter !== 'all') {
      filtered = filtered.filter(e => {
        const assigned = (e.assignedTo || 'Todos').toLowerCase();
        if (assigned === 'todos') return true;
        return assigned === athleteFilter.toLowerCase();
      });
    }
    
    if (searchQuery) {
      filtered = filtered.filter(e => 
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.notes && e.notes.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    return filtered;
  };

  // Exportar eventos
  const exportEvents = () => {
    const dataStr = JSON.stringify(calendarEvents, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `calendario-eventos-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Importar eventos
  const importEvents = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const imported = JSON.parse(event.target.result);
            if (window.confirm('¿Deseas reemplazar todos los eventos actuales con los importados?')) {
              const normalized = Object.fromEntries(
                Object.entries(imported || {}).map(([dateKey, events]) => [
                  dateKey,
                  (events || []).map(evt => ({ assignedTo: 'Todos', ...evt })),
                ])
              );
              updateEvents(normalized);
            }
          } catch (error) {
            alert('Error al importar el archivo. Verifica que sea un JSON válido.');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="w-full">
        {/* Calendar Header */}
        <div className="linear-card" style={{ padding: '24px' }}>
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            <div>
              <h2 className="text-2xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>
                {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
              </h2>
              <p style={{ color: 'var(--text-faint)', fontSize: '14px', marginTop: '4px' }}>Planificación de entrenamientos</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-2" style={{ background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '6px 12px', fontSize: '13px' }}>
                <Users size={14} style={{ color: 'var(--text-faint)' }} />
                <select
                  value={athleteFilter}
                  onChange={(e) => setAthleteFilter(e.target.value)}
                  style={{ background: 'transparent', color: 'var(--text-primary)', border: 'none', outline: 'none' }}
                >
                  <option value="all">Todos los deportistas</option>
                  {athleteOptions.map(option => (
                    option !== 'all' && (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    )
                  ))}
                </select>
              </div>
              <button 
                onClick={previousMonth}
                className="linear-button"
              >
                ← Anterior
              </button>
              <button 
                onClick={() => setCurrentMonth(new Date())}
                className="linear-button-primary"
              >
                Hoy
              </button>
              <button 
                onClick={nextMonth}
                className="linear-button"
              >
                Siguiente →
              </button>
              <button 
                onClick={() => {
                  const today = new Date();
                  handleAddEvent(today.getFullYear(), today.getMonth(), today.getDate());
                }}
                className="linear-button-primary"
              >
                <Plus size={14} />
                Agregar
              </button>
              <button 
                onClick={exportEvents}
                className="linear-button"
                title="Exportar eventos"
              >
                <Download size={14} />
              </button>
              <button 
                onClick={importEvents}
                className="linear-button"
                title="Importar eventos"
              >
                <Upload size={14} />
              </button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center gap-4 mb-6 flex-wrap">
            <div className="flex-1 min-w-[200px] relative">
              <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} size={14} />
              <input
                type="text"
                placeholder="Buscar actividades..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="linear-input"
                style={{ paddingLeft: '32px', width: '100%' }}
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Filter size={14} style={{ color: 'var(--text-faint)' }} />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="linear-input"
                style={{ width: 'auto' }}
              >
                <option value="all">Todos los tipos</option>
                {activityTypes.map(type => (
                  <option key={type.id} value={type.value}>
                    {type.emoji} {type.label}
                  </option>
                ))}
              </select>
              <button
                onClick={() => {
                  setTypeForm({ label: '', emoji: '', color: '#3b82f6' });
                  setEditingTypeId(null);
                  setShowTypeManager(true);
                }}
                className="linear-button"
              >
                <Palette size={14} />
                Editar
              </button>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 mb-6">
            {activityTypes.map(type => (
              <div key={type.id} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: type.color }}
                ></div>
                <span className="text-sm text-gray-400 capitalize">
                  {type.emoji} {type.label}
                </span>
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Day headers */}
            {dayNames.map(day => (
              <div key={day} className="text-center font-semibold text-gray-400 py-2">
                {day}
              </div>
            ))}

            {/* Calendar days */}
            {(() => {
              const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentMonth);
              const days = [];
              
              // Empty cells for days before month starts
              for (let i = 0; i < startingDayOfWeek; i++) {
                days.push(
                  <div key={`empty-${i}`} style={{ minHeight: '120px', background: 'var(--bg-surface)', borderRadius: 'var(--radius)', border: '1px dashed var(--border)' }}></div>
                );
              }

              // Days of the month
              for (let day = 1; day <= daysInMonth; day++) {
                const allEvents = getEventsForDate(year, month, day);
                const events = getFilteredEvents(allEvents);
                const today = new Date();
                const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

                days.push(
                  <div
                    key={day}
                    style={{ 
                      minHeight: '120px', 
                      background: 'var(--bg-overlay)', 
                      borderRadius: 'var(--radius)', 
                      padding: '8px', 
                      border: isToday ? '2px solid var(--accent)' : '1px solid var(--border)',
                      transition: 'all 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-focus)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = isToday ? 'var(--accent)' : 'var(--border)'}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div style={{ fontSize: '14px', fontWeight: 600, color: isToday ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                        {day}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddEvent(year, month, day);
                        }}
                        className="text-gray-400 hover:text-blue-400 hover:bg-blue-500/20 rounded p-1 transition-colors"
                        title="Agregar actividad"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <div 
                      className="space-y-1 cursor-pointer"
                      onClick={() => {
                        setSelectedDate({ day, month, year, events: allEvents });
                        if (allEvents.length > 0) setShowEventModal(true);
                      }}
                    >
                      {events.slice(0, 2).map(event => {
                        const meta = getTypeMeta(event.type);
                        return (
                          <div
                            key={event.id}
                            className={`text-xs rounded px-2 py-1 text-white truncate ${event.completed ? 'opacity-60' : ''}`}
                            style={{ backgroundColor: meta.color }}
                          >
                            {event.time} {meta.emoji}
                          </div>
                        );
                      })}
                      {allEvents.length > 2 && (
                        <div className="text-xs text-gray-400 px-2">
                          +{allEvents.length - 2} más
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              return days;
            })()}
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6" style={{ marginTop: '24px' }}>
          <div className="linear-card" style={{ padding: '24px' }}>
            <div className="flex items-center gap-2 mb-3">
              <Activity size={14} style={{ color: 'var(--text-faint)' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>Sesiones</span>
            </div>
            <p className="text-3xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>{stats.totalSessions}</p>
            <p className="text-sm mt-1" style={{ color: 'var(--success)' }}>
              {stats.completedSessions} completadas
            </p>
          </div>

          <div className="linear-card" style={{ padding: '24px' }}>
            <div className="flex items-center gap-2 mb-3">
              <Zap size={14} style={{ color: 'var(--text-faint)' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>Horas totales</span>
            </div>
            <p className="text-3xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>{stats.totalHours}</p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Tiempo total de entrenamiento</p>
          </div>

          <div className="linear-card" style={{ padding: '24px' }}>
            <div className="flex items-center gap-2 mb-3">
              <Flame size={14} style={{ color: 'var(--text-faint)' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>Intensidad media</span>
            </div>
            <p className="text-3xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>{stats.avgIntensity}</p>
            <p className="text-sm mt-1" style={{ color: 'var(--warning)' }}>
              {stats.avgIntensity >= 2 ? 'Óptimo para tu nivel' : 'Puedes aumentar la intensidad'}
            </p>
          </div>

          <div className="linear-card" style={{ padding: '24px' }}>
            <div className="flex items-center gap-2 mb-3">
              <Target size={14} style={{ color: 'var(--text-faint)' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>Adherencia</span>
            </div>
            <p className="text-3xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>{stats.adherence}%</p>
            <p className="text-sm mt-1" style={{ color: stats.adherence >= 80 ? 'var(--success)' : stats.adherence >= 60 ? 'var(--warning)' : 'var(--danger)' }}>
              {stats.adherence >= 80 ? 'Excelente consistencia' : 
               stats.adherence >= 60 ? 'Buen progreso' : 
               'Necesitas mejorar'}
            </p>
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="linear-card" style={{ padding: '24px', marginTop: '24px' }}>
          <h3 className="text-xl font-bold mb-4 font-display" style={{ color: 'var(--text-primary)' }}>Próximas Sesiones</h3>
          <div className="space-y-3">
            {Object.entries(calendarEvents)
              .filter(([date]) => {
                const eventDate = new Date(date);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return eventDate >= today;
              })
              .sort(([dateA], [dateB]) => new Date(dateA) - new Date(dateB))
              .slice(0, 10)
              .map(([date, events]) => {
                const filteredEvents = getFilteredEvents(events);
                if (filteredEvents.length === 0) return null;
                
                const [year, month, day] = date.split('-').map(Number);
                return (
                  <div key={date}>
                    {filteredEvents.map(event => {
                      const meta = getTypeMeta(event.type);
                      return (
                        <div
                          key={event.id}
                          onClick={() => {
                            setSelectedDate({ events: [event], day, month: month - 1, year });
                            setShowEventModal(true);
                          }}
                          className="flex items-center justify-between p-4 cursor-pointer mb-3"
                          style={{ background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', transition: 'border-color 0.2s' }}
                          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-focus)'}
                          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                        >
                          <div className="flex items-center gap-4">
                            <div
                              className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                              style={{ backgroundColor: `${meta.color}33` }}
                            >
                              {meta.emoji}
                            </div>
                            <div>
                              <h4 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{event.title}</h4>
                              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                {new Date(date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
                              </p>
                              <p style={{ fontSize: '11px', color: 'var(--text-faint)' }}>
                                Asignado a: {event.assignedTo || 'Todos'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-6 text-sm">
                            <div>
                              <p style={{ fontSize: '12px', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Hora</p>
                              <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{event.time}</p>
                            </div>
                            <div>
                              <p style={{ fontSize: '12px', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Duración</p>
                              <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{event.duration}</p>
                            </div>
                            <div>
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                event.intensity === 'alta' ? 'bg-red-500/20 text-red-400' :
                                event.intensity === 'media' ? 'bg-yellow-500/20 text-yellow-400' :
                                'bg-green-500/20 text-green-400'
                              }`}>
                                {event.intensity.toUpperCase()}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            {Object.entries(calendarEvents).filter(([date]) => {
              const eventDate = new Date(date);
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              return eventDate >= today;
            }).length === 0 && (
              <p className="text-gray-400 text-center py-8">No hay eventos próximos</p>
            )}
          </div>
        </div>
      </div>

      {/* Event Modal */}
      {showEventModal && selectedDate && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setShowEventModal(false)}>
          <div className="bg-gray-900 rounded-xl p-6 max-w-2xl w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold">
                {selectedDate.day ? `${selectedDate.day} de ${monthNames[selectedDate.month]}` : 'Detalles del Evento'}
              </h3>
              <button 
                onClick={() => setShowEventModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              {(() => {
                // Obtener eventos actualizados directamente del contexto para mostrar datos en tiempo real
                const dateKey = selectedDate.day ? formatDateKey(selectedDate.year, selectedDate.month, selectedDate.day) : null;
                let eventsToShow = [];
                
                if (dateKey && calendarEvents[dateKey]) {
                  // Si tenemos dateKey, obtener eventos actualizados del contexto
                  eventsToShow = calendarEvents[dateKey].filter(e => 
                    selectedDate.events.some(se => se.id === e.id)
                  );
                } else {
                  // Fallback a los eventos de selectedDate si no hay dateKey
                  eventsToShow = selectedDate.events || [];
                }
                
                return eventsToShow.map(event => {
                  const meta = getTypeMeta(event.type);
                  return (
                    <div key={event.id} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                          style={{ backgroundColor: `${meta.color}33` }}
                        >
                          {meta.emoji}
                        </div>
                        <div>
                          <h4 className="font-semibold text-lg">{event.title}</h4>
                          <p className="text-sm text-gray-400">{event.time} • {event.duration}</p>
                          <p className="text-xs text-gray-500">
                            Tipo: {meta.label} • Asignado a {event.assignedTo || 'Todos'}
                          </p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        event.intensity === 'alta' ? 'bg-red-500/20 text-red-400' :
                        event.intensity === 'media' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-green-500/20 text-green-400'
                      }`}>
                        {event.intensity.toUpperCase()}
                      </span>
                    </div>
                    
                    {event.completed && (
                      <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 mb-3">
                        <p className="text-green-400 text-sm font-semibold">✓ Sesión completada</p>
                        {event.completionObservations && (
                          <div className="mt-2">
                            <p className="text-gray-300 text-sm font-medium">Observaciones:</p>
                            <p className="text-gray-400 text-sm mt-1">{event.completionObservations}</p>
                          </div>
                        )}
                        {event.fatigueLevel && (
                          <div className="mt-2">
                            <p className="text-gray-300 text-sm font-medium">Nivel de cansancio:</p>
                            <p className="text-gray-400 text-sm mt-1 capitalize">
                              {event.fatigueLevel === '1' && 'Muy Bajo'}
                              {event.fatigueLevel === '2' && 'Bajo'}
                              {event.fatigueLevel === '3' && 'Medio'}
                              {event.fatigueLevel === '4' && 'Alto'}
                              {event.fatigueLevel === '5' && 'Muy Alto'}
                            </p>
                          </div>
                        )}
                        {event.notes && !event.completionObservations && <p className="text-gray-400 text-sm mt-1">{event.notes}</p>}
                      </div>
                    )}

                    {event.notes && !event.completed && (
                      <div className="bg-gray-700/50 rounded-lg p-3 mb-3">
                        <p className="text-gray-300 text-sm">{event.notes}</p>
                      </div>
                    )}

                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={() => {
                          if (dateKey) {
                            handleToggleEventCompleted(event.id, dateKey);
                            // Si se marca como completada, el modal de detalles se mantendrá abierto
                            // pero si se desmarca, también se mantiene abierto para mostrar el cambio
                          }
                        }}
                        className={`flex-1 px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                          event.completed 
                            ? 'bg-green-600 hover:bg-green-700' 
                            : 'bg-blue-600 hover:bg-blue-700'
                        }`}
                      >
                        {event.completed ? (
                          <>
                            <CheckCircle size={18} />
                            Desmarcar
                          </>
                        ) : (
                          <>
                            <Circle size={18} />
                            Marcar como Completada
                          </>
                        )}
                      </button>
                      {dateKey && (
                        <>
                          <button
                            onClick={() => {
                              handleEditEvent(event, dateKey);
                              setShowEventModal(false);
                            }}
                            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors flex items-center gap-2"
                          >
                            <Edit2 size={16} />
                            Editar
                          </button>
                          <button
                            onClick={() => {
                              if (dateKey) {
                                handleDeleteEvent(event.id, dateKey);
                                if (selectedDate.events.length === 1) {
                                  setShowEventModal(false);
                                }
                              }
                            }}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors flex items-center gap-2"
                          >
                            <Trash2 size={16} />
                            Eliminar
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  );
                });
              })()}
            </div>

            <button 
              onClick={() => {
                if (selectedDate) {
                  handleAddEvent(selectedDate.year, selectedDate.month, selectedDate.day);
                  setShowEventModal(false);
                }
              }}
              className="w-full mt-4 bg-gray-800 hover:bg-gray-700 px-4 py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              Agregar Nueva Sesión
            </button>
          </div>
        </div>
      )}

      {showAddEventModal && newEventDate && (
        <AddEventModal
          date={newEventDate}
          onSave={saveNewEvent}
          onClose={() => {
            setShowAddEventModal(false);
            setNewEventDate(null);
          }}
          activityTypes={activityTypes}
          athleteOptions={athleteOptions.filter(option => option !== 'all')}
        />
      )}

      {showEditEventModal && editingEvent && (
        <EditEventModal
          event={editingEvent.event}
          dateKey={editingEvent.dateKey}
          onSave={saveEditedEvent}
          onClose={() => {
            setShowEditEventModal(false);
            setEditingEvent(null);
          }}
          activityTypes={activityTypes}
          athleteOptions={athleteOptions.filter(option => option !== 'all')}
        />
      )}

      {showTypeManager && (
        <ActivityTypeManager
          onClose={() => {
            setShowTypeManager(false);
            setTypeForm({ label: '', emoji: '', color: '#3b82f6' });
            setEditingTypeId(null);
          }}
          typeForm={typeForm}
          setTypeForm={setTypeForm}
          editingTypeId={editingTypeId}
          onSave={(data) => {
            if (!data.label.trim()) {
              alert('Ingresa un nombre para el tipo de actividad.');
              return;
            }
            if (!data.emoji.trim()) {
              alert('Ingresa un emoji o ícono para el tipo de actividad.');
              return;
            }
            if (!data.color) {
              alert('Selecciona un color.');
              return;
            }
            if (editingTypeId) {
              updateActivityType(editingTypeId, {
                label: data.label.trim(),
                emoji: data.emoji.trim(),
                color: data.color,
              });
            } else {
              const slugBase = data.label.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
              const exists = activityTypes.find(type => type.value === slugBase);
              const uniqueValue = exists ? `${slugBase}-${Date.now()}` : slugBase || `tipo-${Date.now()}`;
              addActivityType({
                id: `${uniqueValue}-${Date.now()}`,
                value: uniqueValue,
                label: data.label.trim(),
                emoji: data.emoji.trim(),
                color: data.color,
              });
            }
            setShowTypeManager(false);
            setTypeForm({ label: '', emoji: '', color: '#3b82f6' });
            setEditingTypeId(null);
          }}
          onEdit={(type) => {
            setTypeForm({ label: type.label, emoji: type.emoji, color: type.color });
            setEditingTypeId(type.id);
          }}
          onNew={() => {
            setTypeForm({ label: '', emoji: '', color: '#3b82f6' });
            setEditingTypeId(null);
          }}
          onDelete={(typeId) => {
            if (window.confirm('¿Seguro que deseas eliminar este tipo? Los eventos existentes conservarán el identificador.')) {
              deleteActivityType(typeId);
            }
          }}
          activityTypes={activityTypes}
        />
      )}

      {/* Modal de Completar Tarea */}
      {showCompleteModal && completingEvent && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60] p-4" onClick={() => setShowCompleteModal(false)}>
          <div className="bg-gray-900 rounded-xl p-6 max-w-md w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold">Completar Sesión</h3>
              <button 
                onClick={() => {
                  setShowCompleteModal(false);
                  setCompletingEvent(null);
                  setCompletionForm({ observations: '', fatigueLevel: '' });
                }}
                className="text-gray-400 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-gray-300 mb-2">
                  <span className="font-semibold">Actividad:</span> {completingEvent.event.title}
                </p>
                <p className="text-gray-400 text-sm">
                  {completingEvent.event.time} • {completingEvent.event.duration}
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2 text-gray-300">
                  Nivel de Cansancio <span className="text-red-400">*</span>
                </label>
                <select
                  value={completionForm.fatigueLevel}
                  onChange={(e) => setCompletionForm({ ...completionForm, fatigueLevel: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                  required
                >
                  <option value="">Selecciona un nivel</option>
                  <option value="1">1 - Muy Bajo</option>
                  <option value="2">2 - Bajo</option>
                  <option value="3">3 - Medio</option>
                  <option value="4">4 - Alto</option>
                  <option value="5">5 - Muy Alto</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2 text-gray-300">
                  Observaciones
                </label>
                <textarea
                  value={completionForm.observations}
                  onChange={(e) => setCompletionForm({ ...completionForm, observations: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                  rows="4"
                  placeholder="Agrega observaciones sobre la sesión (opcional)..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCompleteModal(false);
                    setCompletingEvent(null);
                    setCompletionForm({ observations: '', fatigueLevel: '' });
                  }}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleCompleteEvent}
                  className="flex-1 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg transition-colors"
                >
                  Completar Sesión
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const AthleteSelector = ({ value, onChange, options }) => {
  const [customValue, setCustomValue] = useState(value !== 'Todos' && value ? value : '');
  const isCustom = customValue && !options.includes(customValue) && value !== 'Todos';
  const [mode, setMode] = useState(isCustom ? 'custom' : (value && value !== 'Todos' ? value : 'Todos'));

  const handleChange = (selected) => {
    if (selected === 'custom') {
      setMode('custom');
      onChange(customValue || '');
      return;
    }
    setMode(selected);
    if (selected === 'Todos') {
      onChange('Todos');
    } else {
      onChange(selected);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-gray-300">
        Asignado a
      </label>
      <select
        value={mode === 'custom' ? 'custom' : mode}
        onChange={(e) => handleChange(e.target.value)}
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
      >
        <option value="Todos">Todos</option>
        {options.map(option => (
          <option key={option} value={option}>{option}</option>
        ))}
        <option value="custom">Personalizado...</option>
      </select>
      {mode === 'custom' && (
        <input
          type="text"
          value={customValue}
          onChange={(e) => {
            setCustomValue(e.target.value);
            onChange(e.target.value);
          }}
          placeholder="Nombre del deportista"
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
        />
      )}
    </div>
  );
};

const ActivityTypeManager = ({ onClose, typeForm, setTypeForm, onSave, onEdit, onNew, onDelete, activityTypes, editingTypeId }) => (
  <>
    <div
      style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: '420px', maxWidth: '95vw', zIndex: 50,
        background: '#0f110f',
        borderLeft: '1px solid #1c221c',
        boxShadow: '-4px 0 32px rgba(0,0,0,0.7)',
        display: 'flex', flexDirection: 'column',
        animation: 'slideInRight 0.32s cubic-bezier(0.4, 0, 0.2, 1)',
        fontFamily: 'var(--font-sans)',
      }}
    >
      {/* Header */}
      <div style={{ padding: '0 16px', height: '40px', borderBottom: '1px solid #1c221c', background: '#0f110f', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Palette size={13} style={{ color: '#7a917a' }} />
          <span style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '-0.02em', color: '#e6ede6' }}>Editar tipos de actividad</span>
        </div>
        <button onClick={onClose} className="btn-icon" style={{ color: '#7a917a' }}><X size={13} /></button>
      </div>

      {/* Subheader */}
      <div style={{ padding: '8px 16px', borderBottom: '1px solid #1c221c', background: '#141714', flexShrink: 0 }}>
        <p style={{ fontSize: '11px', color: '#7a917a', margin: 0 }}>Crea y administra los tipos de actividad del calendario</p>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 12px', background: '#0b0d0b' }}>

        {/* Form nuevo/editar */}
        <div style={{ background: '#141714', border: '1px solid #1c221c', borderRadius: '5px', padding: '12px', marginBottom: '12px' }}>
          <p style={{ fontSize: '11px', fontWeight: 600, color: '#7a917a', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 10px' }}>
            {editingTypeId ? 'Editando tipo' : 'Nuevo tipo'}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#7a917a', marginBottom: '4px' }}>Nombre</label>
              <input
                type="text"
                value={typeForm.label}
                onChange={(e) => setTypeForm(prev => ({ ...prev, label: e.target.value }))}
                style={{ width: '100%', background: '#0b0d0b', border: '1px solid #1c221c', borderRadius: '4px', padding: '6px 10px', color: '#e6ede6', fontSize: '12px', outline: 'none', fontFamily: 'var(--font-sans)', boxSizing: 'border-box' }}
                placeholder="Ej: Gimnasio"
                onFocus={e => e.target.style.borderColor = '#273027'}
                onBlur={e => e.target.style.borderColor = '#1c221c'}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#7a917a', marginBottom: '4px' }}>Emoji / Ícono</label>
              <input
                type="text"
                value={typeForm.emoji}
                onChange={(e) => setTypeForm(prev => ({ ...prev, emoji: e.target.value }))}
                style={{ width: '100%', background: '#0b0d0b', border: '1px solid #1c221c', borderRadius: '4px', padding: '6px 10px', color: '#e6ede6', fontSize: '12px', outline: 'none', fontFamily: 'var(--font-sans)', boxSizing: 'border-box' }}
                placeholder="Ej: 🏋️"
                onFocus={e => e.target.style.borderColor = '#273027'}
                onBlur={e => e.target.style.borderColor = '#1c221c'}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: '#7a917a', marginBottom: '4px' }}>Color</label>
              <input
                type="color"
                value={typeForm.color}
                onChange={(e) => setTypeForm(prev => ({ ...prev, color: e.target.value }))}
                style={{ width: '100%', height: '32px', background: '#0b0d0b', border: '1px solid #1c221c', borderRadius: '4px', cursor: 'pointer', padding: '2px' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '6px', paddingTop: '4px' }}>
              <button
                type="button" onClick={onNew}
                style={{ flex: 1, padding: '6px', background: '#0f110f', border: '1px solid #1c221c', borderRadius: '4px', color: '#7a917a', fontSize: '11px', fontWeight: 500, cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'border-color 150ms' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#273027'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#1c221c'}
              >Limpiar</button>
              <button
                type="button" onClick={() => onSave(typeForm)}
                style={{ flex: 1, padding: '6px', background: '#5CF281', border: '1px solid #5CF281', borderRadius: '4px', color: '#0b0d0b', fontSize: '11px', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'background 150ms' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#7AF59A'; e.currentTarget.style.borderColor = '#7AF59A'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#5CF281'; e.currentTarget.style.borderColor = '#5CF281'; }}
              >Guardar</button>
            </div>
          </div>
        </div>

        {/* Lista de tipos */}
        <p style={{ fontSize: '10px', fontWeight: 500, color: '#3e503e', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 6px' }}>Tipos existentes</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {activityTypes.map(type => (
            <div key={type.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#141714', border: '1px solid #1c221c', borderRadius: '5px', padding: '8px 10px', transition: 'border-color 150ms' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#273027'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#1c221c'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', background: `${type.color}22`, flexShrink: 0 }}>
                  {type.emoji}
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '12px', fontWeight: 500, color: '#e6ede6' }}>{type.label}</p>
                  <p style={{ margin: 0, fontSize: '10px', color: '#3e503e' }}>{type.value}</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  onClick={() => onEdit(type)}
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '26px', height: '26px', background: '#0f110f', border: '1px solid #1c221c', borderRadius: '4px', color: '#7a917a', cursor: 'pointer', transition: 'border-color 150ms' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#273027'; e.currentTarget.style.color = '#e6ede6'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#1c221c'; e.currentTarget.style.color = '#7a917a'; }}
                  title="Editar"
                >
                  <Edit2 size={11} />
                </button>
                <button
                  onClick={() => onDelete(type.id)}
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '26px', height: '26px', background: '#0f110f', border: '1px solid #1c221c', borderRadius: '4px', color: '#e5534b', cursor: 'pointer', transition: 'border-color 150ms' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#e5534b'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#1c221c'}
                  title="Eliminar"
                >
                  <Trash size={11} />
                </button>
              </div>
            </div>
          ))}
          {activityTypes.length === 0 && (
            <p style={{ fontSize: '11px', color: '#3e503e', textAlign: 'center', padding: '20px 0' }}>No hay tipos registrados.</p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: '10px 12px', borderTop: '1px solid #1c221c', background: '#0f110f', flexShrink: 0, display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={onClose}
          style={{ padding: '5px 16px', background: '#141714', border: '1px solid #1c221c', borderRadius: '4px', color: '#7a917a', cursor: 'pointer', fontSize: '11px', fontWeight: 500, fontFamily: 'var(--font-sans)', transition: 'border-color 150ms' }}
          onMouseEnter={e => e.currentTarget.style.borderColor = '#273027'}
          onMouseLeave={e => e.currentTarget.style.borderColor = '#1c221c'}
        >Cerrar</button>
      </div>
    </div>
  </>
);

const AddEventModal = ({ date, onSave, onClose, activityTypes, athleteOptions }) => {
  const [formData, setFormData] = useState({
    title: '',
    time: '08:00',
    duration: '60',
    type: activityTypes[0]?.value || 'running',
    intensity: 'media',
    notes: '',
    assignedTo: 'Todos',
  });

  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) { alert('Por favor ingresa un título para la actividad'); return; }
    if (!formData.assignedTo.trim()) { alert('Define a quién se asigna la actividad.'); return; }
    onSave({ ...formData, duration: `${formData.duration} min` });
  };

  const inputStyle = { width: '100%', background: '#0b0d0b', border: '1px solid #1c221c', borderRadius: '4px', padding: '6px 10px', color: '#e6ede6', fontSize: '12px', outline: 'none', fontFamily: 'var(--font-sans)', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', fontSize: '11px', fontWeight: 500, color: '#7a917a', marginBottom: '4px' };

  return (
    <div
      style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: '420px', maxWidth: '95vw', zIndex: 50,
        background: '#0f110f',
        borderLeft: '1px solid #1c221c',
        boxShadow: '-4px 0 32px rgba(0,0,0,0.7)',
        display: 'flex', flexDirection: 'column',
        animation: 'slideInRight 0.32s cubic-bezier(0.4, 0, 0.2, 1)',
        fontFamily: 'var(--font-sans)',
      }}
    >
      {/* Header */}
      <div style={{ padding: '0 16px', height: '40px', borderBottom: '1px solid #1c221c', background: '#0f110f', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Plus size={13} style={{ color: '#7a917a' }} />
          <span style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '-0.02em', color: '#e6ede6' }}>Agregar actividad</span>
        </div>
        <button onClick={onClose} className="btn-icon" style={{ color: '#7a917a' }}><X size={13} /></button>
      </div>

      {/* Subheader */}
      <div style={{ padding: '8px 16px', borderBottom: '1px solid #1c221c', background: '#141714', flexShrink: 0 }}>
        <p style={{ fontSize: '11px', color: '#7a917a', margin: 0 }}>{date.day} de {monthNames[date.month]}</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} style={{ flex: 1, overflowY: 'auto', padding: '12px', background: '#0b0d0b', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div>
          <label style={labelStyle}>Título de la actividad</label>
          <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} style={inputStyle} placeholder="Ej: Entrenamiento de Fuerza" required
            onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <div>
            <label style={labelStyle}>Hora</label>
            <input type="time" value={formData.time} onChange={(e) => setFormData({ ...formData, time: e.target.value })} style={inputStyle} required
              onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
            />
          </div>
          <div>
            <label style={labelStyle}>Duración (min)</label>
            <input type="number" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} style={inputStyle} min="1" required
              onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
            />
          </div>
        </div>
        <div>
          <label style={labelStyle}>Tipo de actividad</label>
          <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
            {activityTypes.map(type => (<option key={type.id} value={type.value}>{type.emoji} {type.label}</option>))}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Intensidad</label>
          <select value={formData.intensity} onChange={(e) => setFormData({ ...formData, intensity: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
          </select>
        </div>
        <AthleteSelector value={formData.assignedTo} onChange={(value) => setFormData(prev => ({ ...prev, assignedTo: value || 'Todos' }))} options={athleteOptions} />
        <div>
          <label style={labelStyle}>Notas (opcional)</label>
          <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} style={{ ...inputStyle, resize: 'vertical', minHeight: '72px' }} rows="3" placeholder="Notas adicionales..."
            onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
          />
        </div>

        {/* Footer dentro del form para que submit funcione */}
        <div style={{ display: 'flex', gap: '6px', paddingTop: '4px', marginTop: 'auto' }}>
          <button type="button" onClick={onClose}
            style={{ flex: 1, padding: '7px', background: '#141714', border: '1px solid #1c221c', borderRadius: '4px', color: '#7a917a', fontSize: '12px', fontWeight: 500, cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'border-color 150ms' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#273027'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#1c221c'}
          >Cancelar</button>
          <button type="submit"
            style={{ flex: 1, padding: '7px', background: '#5CF281', border: '1px solid #5CF281', borderRadius: '4px', color: '#0b0d0b', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'background 150ms' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#7AF59A'; e.currentTarget.style.borderColor = '#7AF59A'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#5CF281'; e.currentTarget.style.borderColor = '#5CF281'; }}
          >Guardar actividad</button>
        </div>
      </form>
    </div>
  );
};

const EditEventModal = ({ event, dateKey, onSave, onClose, activityTypes, athleteOptions }) => {
  const [formData, setFormData] = useState({
    title: event.title || '',
    time: event.time || '08:00',
    duration: event.duration ? event.duration.replace(' min', '') : '60',
    type: event.type || activityTypes[0]?.value || 'running',
    intensity: event.intensity || 'media',
    notes: event.notes || '',
    assignedTo: event.assignedTo || 'Todos',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) { alert('Por favor ingresa un título para la actividad'); return; }
    if (!formData.assignedTo.trim()) { alert('Define a quién se asigna la actividad.'); return; }
    onSave({ ...formData, duration: `${formData.duration} min` });
  };

  const inputStyle = { width: '100%', background: '#0b0d0b', border: '1px solid #1c221c', borderRadius: '4px', padding: '6px 10px', color: '#e6ede6', fontSize: '12px', outline: 'none', fontFamily: 'var(--font-sans)', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', fontSize: '11px', fontWeight: 500, color: '#7a917a', marginBottom: '4px' };

  return (
    <div
      style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: '420px', maxWidth: '95vw', zIndex: 50,
        background: '#0f110f',
        borderLeft: '1px solid #1c221c',
        boxShadow: '-4px 0 32px rgba(0,0,0,0.7)',
        display: 'flex', flexDirection: 'column',
        animation: 'slideInRight 0.32s cubic-bezier(0.4, 0, 0.2, 1)',
        fontFamily: 'var(--font-sans)',
      }}
    >
      {/* Header */}
      <div style={{ padding: '0 16px', height: '40px', borderBottom: '1px solid #1c221c', background: '#0f110f', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Edit2 size={13} style={{ color: '#7a917a' }} />
          <span style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '-0.02em', color: '#e6ede6' }}>Editar actividad</span>
        </div>
        <button onClick={onClose} className="btn-icon" style={{ color: '#7a917a' }}><X size={13} /></button>
      </div>

      {/* Subheader */}
      <div style={{ padding: '8px 16px', borderBottom: '1px solid #1c221c', background: '#141714', flexShrink: 0 }}>
        <p style={{ fontSize: '11px', color: '#7a917a', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{event.title}</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} style={{ flex: 1, overflowY: 'auto', padding: '12px', background: '#0b0d0b', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div>
          <label style={labelStyle}>Título de la actividad</label>
          <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} style={inputStyle} placeholder="Ej: Entrenamiento de Fuerza" required
            onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <div>
            <label style={labelStyle}>Hora</label>
            <input type="time" value={formData.time} onChange={(e) => setFormData({ ...formData, time: e.target.value })} style={inputStyle} required
              onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
            />
          </div>
          <div>
            <label style={labelStyle}>Duración (min)</label>
            <input type="number" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} style={inputStyle} min="1" required
              onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
            />
          </div>
        </div>
        <div>
          <label style={labelStyle}>Tipo de actividad</label>
          <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
            {activityTypes.map(type => (<option key={type.id} value={type.value}>{type.emoji} {type.label}</option>))}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Intensidad</label>
          <select value={formData.intensity} onChange={(e) => setFormData({ ...formData, intensity: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
          </select>
        </div>
        <AthleteSelector value={formData.assignedTo} onChange={(value) => setFormData(prev => ({ ...prev, assignedTo: value || 'Todos' }))} options={athleteOptions} />
        <div>
          <label style={labelStyle}>Notas (opcional)</label>
          <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} style={{ ...inputStyle, resize: 'vertical', minHeight: '72px' }} rows="3" placeholder="Notas adicionales..."
            onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
          />
        </div>
        <div style={{ display: 'flex', gap: '6px', paddingTop: '4px', marginTop: 'auto' }}>
          <button type="button" onClick={onClose}
            style={{ flex: 1, padding: '7px', background: '#141714', border: '1px solid #1c221c', borderRadius: '4px', color: '#7a917a', fontSize: '12px', fontWeight: 500, cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'border-color 150ms' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#273027'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#1c221c'}
          >Cancelar</button>
          <button type="submit"
            style={{ flex: 1, padding: '7px', background: '#5CF281', border: '1px solid #5CF281', borderRadius: '4px', color: '#0b0d0b', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'background 150ms' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#7AF59A'; e.currentTarget.style.borderColor = '#7AF59A'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#5CF281'; e.currentTarget.style.borderColor = '#5CF281'; }}
          >Guardar cambios</button>
        </div>
      </form>
    </div>
  );
};

export default CalendarView;

