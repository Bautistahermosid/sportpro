import React, { useState, useMemo } from 'react';
import { Activity, Clock, TrendingUp, MapPin, Heart, Zap, Calendar, Filter, Search, Plus, Download, Play, Pause, ChevronRight, Award, Target, Flame, Wind, X, Edit2 } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useCalendarEvents } from '../contexts/CalendarEventsContext';

// Función para calcular GET (Gasto Energético Total) según fórmula OMS
const calculateGET = (weight, height, age, gender, activityLevel = 'moderada') => {
  // Calcular TMB (Tasa Metabólica Basal) usando fórmula OMS
  // TMB = 10 × peso(kg) + 6.25 × altura(cm) - 5 × edad(años) + factor
  // Factor: +5 para hombres, -161 para mujeres
  const genderFactor = gender === 'masculino' || gender === 'male' ? 5 : -161;
  const tmb = (10 * weight) + (6.25 * height) - (5 * age) + genderFactor;
  
  // Factores de actividad según OMS
  const activityFactors = {
    sedentaria: 1.2,
    ligera: 1.375,
    moderada: 1.55,
    intensa: 1.725,
    muyIntensa: 1.9
  };
  
  const activityFactor = activityFactors[activityLevel] || 1.55;
  const get = tmb * activityFactor;
  
  return {
    tmb: Math.round(tmb),
    get: Math.round(get)
  };
};

// Función para calcular calorías quemadas por tipo de ejercicio
const calculateExerciseCalories = (type, duration, intensity, weight) => {
  // Duración en minutos
  const minutes = parseInt(duration.replace(/[^0-9]/g, '')) || 0;
  
  // METs (Metabolic Equivalent of Task) por tipo de ejercicio e intensidad
  const mets = {
    running: { baja: 6, media: 8, alta: 12 },
    cycling: { baja: 4, media: 8, alta: 12 },
    swimming: { baja: 6, media: 8, alta: 10 },
    strength: { baja: 3, media: 5, alta: 8 },
    recovery: { baja: 2, media: 3, alta: 4 },
    flexibility: { baja: 2, media: 3, alta: 4 },
    competition: { baja: 8, media: 10, alta: 12 }
  };
  
  const metValue = mets[type]?.[intensity] || 5;
  // Calorías = METs × peso(kg) × tiempo(horas)
  const calories = metValue * weight * (minutes / 60);
  
  return Math.round(calories);
};

// Función para convertir eventos del calendario a formato de entrenamientos
const convertEventsToTrainings = (calendarEvents) => {
  const trainings = [];
  
  Object.entries(calendarEvents).forEach(([date, events]) => {
    events.forEach(event => {
      const [year, month, day] = date.split('-').map(Number);
      const eventDate = new Date(year, month - 1, day);
      
      // Extraer duración en minutos (manejar casos donde duration puede ser undefined)
      const durationStr = event.duration || '0 min';
      const durationMinutes = typeof durationStr === 'string' 
        ? parseInt(durationStr.replace(/[^0-9]/g, '')) || 0
        : durationStr || 0;
      const hours = Math.floor(durationMinutes / 60);
      const minutes = durationMinutes % 60;
      const durationFormatted = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;
      
      // Calcular distancia estimada según tipo (aproximaciones)
      let distance = '-';
      let avgPace = '-';
      if (event.type === 'running') {
        // Estimación: 5-8 km/h según intensidad
        const speed = event.intensity === 'alta' ? 8 : event.intensity === 'media' ? 6.5 : 5;
        const km = (speed * durationMinutes / 60).toFixed(1);
        distance = `${km} km`;
        const paceMinutes = Math.floor(60 / speed);
        const paceSeconds = Math.round((60 / speed - paceMinutes) * 60);
        avgPace = `${paceMinutes}:${String(paceSeconds).padStart(2, '0')} /km`;
      } else if (event.type === 'cycling') {
        const speed = event.intensity === 'alta' ? 25 : event.intensity === 'media' ? 20 : 15;
        const km = (speed * durationMinutes / 60).toFixed(1);
        distance = `${km} km`;
        avgPace = `${speed} km/h`;
      } else if (event.type === 'swimming') {
        const speed = event.intensity === 'alta' ? 3 : event.intensity === 'media' ? 2.5 : 2;
        const km = (speed * durationMinutes / 60).toFixed(1);
        distance = `${km} km`;
        avgPace = `${Math.floor(60 / speed)}:${String(Math.round((60 / speed - Math.floor(60 / speed)) * 60)).padStart(2, '0')} /100m`;
      }
      
      trainings.push({
        id: event.id,
        title: event.title,
        type: event.type,
        date: date,
        dateKey: date, // Guardar dateKey para poder editar/eliminar
        time: event.time,
        duration: durationFormatted,
        // Usar valores guardados si existen, sino usar los calculados
        // Usar null para indicar que no hay valor guardado (para distinguir de 0)
        distance: event.trainingDistance !== null && event.trainingDistance !== undefined ? event.trainingDistance : distance,
        avgPace: event.trainingPace !== null && event.trainingPace !== undefined ? event.trainingPace : avgPace,
        calories: event.trainingCalories !== null && event.trainingCalories !== undefined ? event.trainingCalories : null, // Se calculará después si es null
        avgHR: event.trainingAvgHR !== null && event.trainingAvgHR !== undefined ? event.trainingAvgHR : null, // Se puede estimar si es null
        maxHR: event.trainingMaxHR !== null && event.trainingMaxHR !== undefined ? event.trainingMaxHR : null,
        elevation: event.trainingElevation !== null && event.trainingElevation !== undefined ? event.trainingElevation : 0,
        completed: event.completed,
        intensity: event.intensity,
        notes: event.notes || '',
        completionObservations: event.completionObservations || '',
        fatigueLevel: event.fatigueLevel || null,
        completedAt: event.completedAt || null,
        durationMinutes: durationMinutes
      });
    });
  });
  
  // Ordenar por fecha descendente
  return trainings.sort((a, b) => new Date(b.date) - new Date(a.date));
};

const TrainingSection = ({ onCreateTraining = () => {} }) => {
  const { calendarEvents, deleteEvent, updateEvent, activityTypes } = useCalendarEvents();
  const [activeFilter, setActiveFilter] = useState('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTraining, setSelectedTraining] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTraining, setEditingTraining] = useState(null);

  // Datos biométricos del usuario (deberían venir de Biometria o localStorage)
  // Por ahora usamos valores por defecto
  const userData = useMemo(() => {
    const saved = localStorage.getItem('userBiometricData');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error loading biometric data:', e);
      }
    }
    // Valores por defecto
    return {
      weight: 72.5,
      height: 175,
      age: 25,
      gender: 'masculino',
      activityLevel: 'moderada'
    };
  }, []);

  // Convertir eventos del calendario a entrenamientos
  const trainings = useMemo(() => {
    const converted = convertEventsToTrainings(calendarEvents);
    
    // Calcular calorías para cada entrenamiento
    return converted.map(training => {
      // Verificar si hay valores guardados personalizados
      // null/undefined = no guardado (calcular), cualquier número (incluso 0) = valor guardado (usar)
      const hasCustomCalories = training.calories !== null && training.calories !== undefined;
      const hasCustomAvgHR = training.avgHR !== null && training.avgHR !== undefined;
      const hasCustomMaxHR = training.maxHR !== null && training.maxHR !== undefined;
      
      // Calcular o usar valores guardados
      const finalCalories = hasCustomCalories 
        ? training.calories 
        : calculateExerciseCalories(
            training.type,
            training.durationMinutes + ' min',
            training.intensity,
            userData.weight
          );
      
      // Calcular FC si no hay valores guardados
      let finalAvgHR = training.avgHR;
      let finalMaxHR = training.maxHR;
      
      if (!hasCustomAvgHR || !hasCustomMaxHR) {
        const maxHR = 220 - userData.age;
        const hrRanges = {
          baja: { min: 0.5, max: 0.6 },
          media: { min: 0.6, max: 0.75 },
          alta: { min: 0.75, max: 0.9 }
        };
        const range = hrRanges[training.intensity] || hrRanges.media;
        
        if (!hasCustomAvgHR) {
          finalAvgHR = Math.round(maxHR * (range.min + range.max) / 2);
        }
        if (!hasCustomMaxHR) {
          finalMaxHR = Math.round(maxHR * range.max);
        }
      }
      
      return {
        ...training,
        calories: finalCalories,
        avgHR: finalAvgHR,
        maxHR: finalMaxHR
      };
    });
  }, [calendarEvents, userData]);


  const typeColors = {
    running: 'bg-blue-500',
    cycling: 'bg-green-500',
    swimming: 'bg-cyan-500',
    strength: 'bg-purple-500',
    recovery: 'bg-yellow-500',
    flexibility: 'bg-pink-500',
    competition: 'bg-red-500',
  };

  const typeIcons = {
    running: '🏃',
    cycling: '🚴',
    swimming: '🏊',
    strength: '💪',
    recovery: '🧘',
    flexibility: '🤸',
    competition: '🏆',
  };

  const typeLabels = {
    running: 'Carrera',
    cycling: 'Ciclismo',
    swimming: 'Natación',
    strength: 'Fuerza',
    recovery: 'Recuperación',
    flexibility: 'Flexibilidad',
    competition: 'Competencia',
  };

  // Calcular estadísticas dinámicas
  const stats = useMemo(() => {
    const totalTrainings = trainings.length;
    const totalMinutes = trainings.reduce((sum, t) => sum + (t.durationMinutes || 0), 0);
    const totalHours = Math.round(totalMinutes / 60);
    const totalDistance = trainings.reduce((sum, t) => {
      const dist = parseFloat(t.distance.replace(/[^0-9.]/g, '')) || 0;
      return sum + dist;
    }, 0);
    const totalCalories = trainings.reduce((sum, t) => sum + (t.calories || 0), 0);
    
    return [
      { label: 'Total Entrenamientos', value: String(totalTrainings), icon: Activity, color: 'bg-blue-500', change: `${trainings.filter(t => t.completed).length} completados` },
      { label: 'Tiempo Total', value: `${totalHours}h`, icon: Clock, color: 'bg-purple-500', change: `${Math.round(totalMinutes)} min total` },
      { label: 'Distancia Total', value: `${totalDistance.toFixed(1)} km`, icon: MapPin, color: 'bg-green-500', change: 'Distancia acumulada' },
      { label: 'Calorías Quemadas', value: `${(totalCalories / 1000).toFixed(1)}k`, icon: Flame, color: 'bg-orange-500', change: `${totalCalories} kcal` },
    ];
  }, [trainings]);

  // Calcular datos semanales y calorías con GET
  const weeklyData = useMemo(() => {
    const get = calculateGET(userData.weight, userData.height, userData.age, userData.gender, userData.activityLevel);
    const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    
    // Obtener fecha de inicio de semana (domingo)
    const today = new Date();
    const dayOfWeek = today.getDay();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0);
    
    const weekData = dayNames.map((dayName, index) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + index);
      const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      
      // Obtener entrenamientos del día
      const dayTrainings = trainings.filter(t => t.date === dateKey);
      
      const distancia = dayTrainings.reduce((sum, t) => {
        const dist = parseFloat(t.distance.replace(/[^0-9.]/g, '')) || 0;
        return sum + dist;
      }, 0);
      
      const tiempo = dayTrainings.reduce((sum, t) => sum + (t.durationMinutes || 0), 0);
      
      // Calorías del ejercicio
      const exerciseCalories = dayTrainings.reduce((sum, t) => sum + (t.calories || 0), 0);
      
      // Calorías totales = GET (gasto energético total) + calorías del ejercicio
      const calorias = get.get + exerciseCalories;
      
      return {
        day: dayName,
        distancia: Math.round(distancia * 10) / 10,
        tiempo: tiempo,
        calorias: Math.round(calorias),
        get: get.get,
        exerciseCalories: exerciseCalories
      };
    });
    
    return weekData;
  }, [trainings, userData]);

  const filteredTrainings = trainings.filter(training => {
    const matchesFilter = activeFilter === 'todos' || training.type === activeFilter;
    const matchesSearch = training.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleTrainingClick = (training) => {
    setSelectedTraining(training);
    setShowDetailModal(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => (
            <div key={idx} className="linear-card" style={{ padding: '24px' }}>
              <div className="flex items-center gap-2 mb-3">
                <stat.icon size={14} style={{ color: 'var(--text-faint)' }} />
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>{stat.label}</span>
              </div>
              <p className="text-3xl font-bold font-display mb-2" style={{ color: 'var(--text-primary)' }}>{stat.value}</p>
              <p style={{ color: 'var(--success)', fontSize: '12px' }}>{stat.change}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="linear-card" style={{ padding: '24px' }}>
            <h3 className="text-xl font-bold mb-6 font-display" style={{ color: 'var(--text-primary)' }}>Actividad Semanal</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" stroke="var(--text-muted)" tick={{ fontSize: 13 }} />
                <YAxis stroke="var(--text-muted)" tick={{ fontSize: 13 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}
                  labelStyle={{ color: 'var(--text-primary)' }}
                />
                <Bar dataKey="distancia" fill="#5CF281" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="linear-card" style={{ padding: '24px' }}>
            <h3 className="text-xl font-bold mb-6 font-display" style={{ color: 'var(--text-primary)' }}>Calorías por Día</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorCalorias" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D2F542" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#D2F542" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" stroke="var(--text-muted)" tick={{ fontSize: 13 }} />
                <YAxis stroke="var(--text-muted)" tick={{ fontSize: 13 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}
                  labelStyle={{ color: 'var(--text-primary)' }}
                />
                <Area type="monotone" dataKey="calorias" stroke="#D2F542" strokeWidth={1.5} fillOpacity={1} fill="url(#colorCalorias)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="linear-card" style={{ padding: '24px' }}>
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-2 w-full md:w-auto relative">
              <Search size={14} style={{ position: 'absolute', left: '12px', color: 'var(--text-faint)' }} />
              <input
                type="text"
                placeholder="Buscar entrenamientos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="linear-input"
                style={{ width: '100%', paddingLeft: '32px' }}
              />
            </div>
            
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
              <Filter size={20} className="text-gray-400 flex-shrink-0" />
              {['todos', 'running', 'cycling', 'swimming', 'strength', 'recovery', 'flexibility', 'competition'].map(filter => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={activeFilter === filter ? 'linear-button-primary' : 'linear-button'}
                >
                  {filter === 'todos' ? 'Todos' : typeLabels[filter]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="linear-card">
          <div className="p-6 border-b border-gray-800" style={{ borderColor: 'var(--border)' }}>
            <h3 className="text-xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>Historial de Entrenamientos</h3>
            <p style={{ color: 'var(--text-faint)', fontSize: '13px', marginTop: '4px' }}>{filteredTrainings.length} entrenamientos encontrados</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {filteredTrainings.map((training, i) => (
              <div
                key={training.id}
                onClick={() => handleTrainingClick(training)}
                style={{
                  padding: '24px',
                  cursor: 'pointer',
                  borderBottom: i < filteredTrainings.length - 1 ? '1px solid var(--border)' : 'none',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-overlay)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div className={`${typeColors[training.type]} w-14 h-14 rounded-xl flex items-center justify-center text-2xl`}>
                      {typeIcons[training.type]}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1 flex-wrap">
                        <h4 className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>{training.title}</h4>
                        {training.completed ? (
                          <span className="bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded-full">
                            Completado
                          </span>
                        ) : (
                          <span className="bg-blue-500/20 text-blue-400 text-xs px-2 py-1 rounded-full">
                            Programado
                          </span>
                        )}
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          training.intensity === 'alta' ? 'bg-red-500/20 text-red-400' :
                          training.intensity === 'media' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-green-500/20 text-green-400'
                        }`}>
                          {training.intensity.toUpperCase()}
                        </span>
                        {training.fatigueLevel && (
                          <span className="bg-orange-500/20 text-orange-400 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                            <span>💪</span>
                            <span>
                              {training.fatigueLevel === '1' && 'Muy Bajo' ||
                               training.fatigueLevel === '2' && 'Bajo' ||
                               training.fatigueLevel === '3' && 'Medio' ||
                               training.fatigueLevel === '4' && 'Alto' ||
                               training.fatigueLevel === '5' && 'Muy Alto'}
                            </span>
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                        {new Date(training.date).toLocaleDateString('es-ES', { 
                          weekday: 'long', 
                          day: 'numeric', 
                          month: 'long',
                          year: 'numeric'
                        })} • {training.time}
                      </p>
                    </div>
                  </div>

                  <div className="hidden lg:flex items-center gap-8 text-sm">
                    <div className="text-center">
                      <p style={{ fontSize: '11px', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>Duración</p>
                      <p className="font-semibold flex items-center gap-1" style={{ color: 'var(--text-primary)' }}>
                        <Clock size={16} />
                        {training.duration}
                      </p>
                    </div>
                    <div className="text-center">
                      <p style={{ fontSize: '11px', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>Distancia</p>
                      <p className="font-semibold flex items-center gap-1" style={{ color: 'var(--text-primary)' }}>
                        <MapPin size={16} />
                        {training.distance}
                      </p>
                    </div>
                    <div className="text-center">
                      <p style={{ fontSize: '11px', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>Ritmo</p>
                      <p className="font-semibold flex items-center gap-1" style={{ color: 'var(--text-primary)' }}>
                        <Zap size={16} />
                        {training.avgPace}
                      </p>
                    </div>
                    <div className="text-center">
                      <p style={{ fontSize: '11px', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>FC Media</p>
                      <p className="font-semibold flex items-center gap-1">
                        <Heart size={16} className="text-red-500" />
                        {training.avgHR} bpm
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-400 mb-1">Calorías</p>
                      <p className="font-semibold flex items-center gap-1">
                        <Flame size={16} className="text-orange-500" />
                        {training.calories}
                      </p>
                    </div>
                  </div>

                  <ChevronRight size={20} className="text-gray-400 ml-4" />
                </div>

                <div className="lg:hidden grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-800">
                  <div className="text-center">
                    <p className="text-gray-400 text-xs mb-1">Duración</p>
                    <p className="font-semibold text-sm">{training.duration}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-400 text-xs mb-1">Distancia</p>
                    <p className="font-semibold text-sm">{training.distance}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-400 text-xs mb-1">Calorías</p>
                    <p className="font-semibold text-sm">{training.calories}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showDetailModal && selectedTraining && (
        <div
          style={{
            position: 'fixed', top: 0, right: 0, bottom: 0,
            width: '480px', maxWidth: '95vw', zIndex: 50,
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <span style={{ fontSize: '18px', flexShrink: 0 }}>{typeIcons[selectedTraining.type]}</span>
              <span style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '-0.02em', color: '#e6ede6', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selectedTraining.title}</span>
            </div>
            <button onClick={() => setShowDetailModal(false)} className="btn-icon" style={{ color: '#7a917a', flexShrink: 0 }}>
              <X size={13} />
            </button>
          </div>

          {/* Subheader con fecha y badges */}
          <div style={{ padding: '8px 16px', borderBottom: '1px solid #1c221c', background: '#141714', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
            <p style={{ fontSize: '11px', color: '#7a917a', margin: 0 }}>
              {new Date(selectedTraining.date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            <div style={{ display: 'flex', gap: '4px' }}>
              <span style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '10px', fontWeight: 500, background: selectedTraining.completed ? '#141714' : '#141714', color: selectedTraining.completed ? '#5CF281' : '#7a917a', border: '1px solid ' + (selectedTraining.completed ? '#273027' : '#1c221c') }}>
                {selectedTraining.completed ? 'Completado' : 'Programado'}
              </span>
              <span style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '10px', fontWeight: 500, background: '#141714', border: '1px solid #1c221c', color: selectedTraining.intensity === 'alta' ? '#e5534b' : selectedTraining.intensity === 'media' ? '#f5c542' : '#5CF281' }}>
                {selectedTraining.intensity}
              </span>
            </div>
          </div>

          {/* Content scrollable */}
          <div style={{ flex: 1, overflowY: 'auto', background: '#0b0d0b' }}>

            {/* Stats grid */}
            <div style={{ padding: '12px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', borderBottom: '1px solid #1c221c' }}>
              {[
                { icon: <Clock size={13} />, label: 'Duración', value: selectedTraining.duration },
                { icon: <MapPin size={13} />, label: 'Distancia', value: selectedTraining.distance },
                { icon: <Zap size={13} />, label: 'Ritmo medio', value: selectedTraining.avgPace },
                { icon: <Flame size={13} />, label: 'Calorías', value: selectedTraining.calories },
                { icon: <Heart size={13} />, label: 'FC Media', value: `${selectedTraining.avgHR} bpm` },
                { icon: <Heart size={13} />, label: 'FC Máxima', value: `${selectedTraining.maxHR} bpm` },
                { icon: <TrendingUp size={13} />, label: 'Desnivel', value: `${selectedTraining.elevation}m` },
                { icon: <Wind size={13} />, label: 'Tipo', value: typeLabels[selectedTraining.type] },
              ].map(({ icon, label, value }) => (
                <div key={label} style={{ background: '#141714', border: '1px solid #1c221c', borderRadius: '5px', padding: '10px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px', color: '#3e503e' }}>
                    {icon}
                    <span style={{ fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
                  </div>
                  <p style={{ fontSize: '16px', fontWeight: 700, color: '#e6ede6', margin: 0, fontFamily: 'var(--font-serif)' }}>{value}</p>
                </div>
              ))}
            </div>

            {/* HR Zones */}
            {selectedTraining.hrZones && (
              <div style={{ padding: '12px', borderBottom: '1px solid #1c221c' }}>
                <p style={{ fontSize: '10px', fontWeight: 600, color: '#3e503e', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>Zonas de frecuencia cardíaca</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {selectedTraining.hrZones.map((zone, idx) => (
                    <div key={idx}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                        <span style={{ fontSize: '11px', color: '#7a917a' }}>{zone.zone}</span>
                        <span style={{ fontSize: '11px', color: '#3e503e' }}>{zone.minutes} min ({zone.percentage}%)</span>
                      </div>
                      <div style={{ background: '#1c221c', borderRadius: '2px', height: '3px' }}>
                        <div style={{ height: '3px', borderRadius: '2px', width: `${zone.percentage}%`, background: idx === 0 ? '#5CF281' : idx === 1 ? '#7af59a' : idx === 2 ? '#f5c542' : '#e5534b' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Completion info */}
            {selectedTraining.completed && (selectedTraining.completionObservations || selectedTraining.fatigueLevel) && (
              <div style={{ padding: '12px', borderBottom: '1px solid #1c221c' }}>
                <p style={{ fontSize: '10px', fontWeight: 600, color: '#3e503e', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>Completación</p>
                {selectedTraining.completionObservations && (
                  <p style={{ fontSize: '12px', color: '#7a917a', background: '#141714', border: '1px solid #1c221c', borderRadius: '4px', padding: '8px 10px', marginBottom: '8px' }}>{selectedTraining.completionObservations}</p>
                )}
                {selectedTraining.fatigueLevel && (
                  <div style={{ background: '#141714', border: '1px solid #1c221c', borderRadius: '4px', padding: '8px 10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <span style={{ fontSize: '11px', color: '#7a917a' }}>Cansancio</span>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: '#e6ede6' }}>
                        {selectedTraining.fatigueLevel === '1' && '1 — Muy Bajo'}
                        {selectedTraining.fatigueLevel === '2' && '2 — Bajo'}
                        {selectedTraining.fatigueLevel === '3' && '3 — Medio'}
                        {selectedTraining.fatigueLevel === '4' && '4 — Alto'}
                        {selectedTraining.fatigueLevel === '5' && '5 — Muy Alto'}
                      </span>
                    </div>
                    <div style={{ background: '#1c221c', borderRadius: '2px', height: '3px' }}>
                      <div style={{ height: '3px', borderRadius: '2px', width: `${(parseInt(selectedTraining.fatigueLevel) / 5) * 100}%`, background: parseInt(selectedTraining.fatigueLevel) <= 2 ? '#5CF281' : parseInt(selectedTraining.fatigueLevel) === 3 ? '#f5c542' : '#e5534b' }} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Notes */}
            {selectedTraining.notes && (
              <div style={{ padding: '12px', borderBottom: '1px solid #1c221c' }}>
                <p style={{ fontSize: '10px', fontWeight: 600, color: '#3e503e', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>Notas</p>
                <p style={{ fontSize: '12px', color: '#7a917a', lineHeight: '1.6' }}>{selectedTraining.notes}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div style={{ padding: '10px 12px', borderTop: '1px solid #1c221c', background: '#0f110f', flexShrink: 0, display: 'flex', gap: '6px' }}>
            <button
              onClick={() => {
                setEditingTraining(selectedTraining);
                setShowEditModal(true);
                setShowDetailModal(false);
              }}
              style={{ flex: 1, padding: '7px', background: '#5CF281', border: '1px solid #5CF281', borderRadius: '4px', color: '#0b0d0b', fontSize: '11px', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', transition: 'background 150ms' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#7AF59A'; e.currentTarget.style.borderColor = '#7AF59A'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#5CF281'; e.currentTarget.style.borderColor = '#5CF281'; }}
            >
              <Edit2 size={11} /> Editar
            </button>
            <button
              onClick={() => {
                const dataStr = JSON.stringify(selectedTraining, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(dataBlob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `entrenamiento-${selectedTraining.title.replace(/\s+/g, '-')}-${selectedTraining.date}.json`;
                link.click();
                URL.revokeObjectURL(url);
              }}
              style={{ flex: 1, padding: '7px', background: '#141714', border: '1px solid #1c221c', borderRadius: '4px', color: '#7a917a', fontSize: '11px', fontWeight: 500, cursor: 'pointer', fontFamily: 'var(--font-sans)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', transition: 'border-color 150ms' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#273027'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#1c221c'}
            >
              <Download size={11} /> Exportar
            </button>
            <button
              onClick={() => {
                if (window.confirm('¿Estás seguro de que deseas eliminar este entrenamiento?')) {
                  if (selectedTraining.dateKey) {
                    deleteEvent(selectedTraining.dateKey, selectedTraining.id);
                    setShowDetailModal(false);
                    setSelectedTraining(null);
                  }
                }
              }}
              style={{ padding: '7px 10px', background: '#141714', border: '1px solid #1c221c', borderRadius: '4px', color: '#e5534b', fontSize: '11px', fontWeight: 500, cursor: 'pointer', fontFamily: 'var(--font-sans)', display: 'flex', alignItems: 'center', gap: '4px', transition: 'border-color 150ms' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#e5534b'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#1c221c'}
            >
              <X size={11} />
            </button>
          </div>
        </div>
      )}

      {/* Modal de Edición */}
      {showEditModal && editingTraining && (
        <EditTrainingModal
          training={editingTraining}
          onSave={(updatedData) => {
            if (editingTraining.dateKey) {
              // Convertir los datos del entrenamiento al formato del evento
              const durationMinutes = parseInt(updatedData.duration) || 0;
              
              // Formatear distancia: si tiene valor, agregar " km" si no lo tiene
              let distanceValue = updatedData.distance;
              if (distanceValue && distanceValue.toString().trim() !== '') {
                const distStr = distanceValue.toString().trim();
                if (!distStr.includes('km') && !distStr.includes('-')) {
                  distanceValue = `${distStr} km`;
                }
              } else {
                distanceValue = null;
              }
              
              // Formatear ritmo: si está vacío, guardar null
              const paceValue = updatedData.pace && updatedData.pace.trim() !== '' ? updatedData.pace.trim() : null;
              
              updateEvent(editingTraining.dateKey, editingTraining.id, {
                title: updatedData.title,
                time: updatedData.time,
                duration: `${durationMinutes} min`,
                type: updatedData.type,
                intensity: updatedData.intensity,
                notes: updatedData.notes || '',
                // Guardar datos de entrenamiento personalizados
                // null = no guardado, cualquier número (incluyendo 0) = valor guardado
                trainingDistance: distanceValue,
                trainingPace: paceValue,
                trainingCalories: updatedData.calories, // Ya viene procesado desde handleSubmit (null o número)
                trainingAvgHR: updatedData.avgHR, // Ya viene procesado desde handleSubmit (null o número)
                trainingMaxHR: updatedData.maxHR, // Ya viene procesado desde handleSubmit (null o número)
                trainingElevation: updatedData.elevation, // Ya viene procesado desde handleSubmit (null o número)
              });
              
              setShowEditModal(false);
              setEditingTraining(null);
              
              // Cerrar el modal de detalles - los datos se actualizarán automáticamente
              // cuando el usuario vuelva a abrir el modal, ya que trainings se recalcula
              setShowDetailModal(false);
              setSelectedTraining(null);
            }
          }}
          onClose={() => {
            setShowEditModal(false);
            setEditingTraining(null);
            // No reabrir el modal de detalles automáticamente al cancelar
            // El usuario puede abrirlo nuevamente si lo desea
          }}
          activityTypes={activityTypes}
        />
      )}
    </div>
  );
};

// Componente Modal de Edición
const EditTrainingModal = ({ training, onSave, onClose, activityTypes }) => {
  // Extraer distancia numérica si existe (ej: "5.2 km" -> 5.2)
  const extractDistance = (distanceStr) => {
    if (!distanceStr || distanceStr === '-') return '';
    const match = distanceStr.match(/(\d+\.?\d*)/);
    return match ? match[1] : '';
  };

  // Extraer ritmo (formato: "7:30 /km" o "20 km/h")
  const extractPace = (paceStr) => {
    if (!paceStr || paceStr === '-') return '';
    return paceStr;
  };

  // Parsear duración desde formato HH:MM:SS o desde minutos
  const parseDuration = (durationStr, durationMinutes) => {
    if (durationStr && durationStr.includes(':')) {
      // Formato HH:MM:SS
      const parts = durationStr.split(':');
      return {
        hours: parseInt(parts[0]) || 0,
        minutes: parseInt(parts[1]) || 0,
        seconds: parseInt(parts[2]) || 0,
      };
    } else if (durationMinutes) {
      // Desde minutos totales
      const totalSeconds = durationMinutes * 60;
      return {
        hours: Math.floor(totalSeconds / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60,
      };
    }
    return { hours: 1, minutes: 0, seconds: 0 };
  };

  const parsedDuration = parseDuration(training.duration, training.durationMinutes);

  const [formData, setFormData] = useState({
    title: training.title || '',
    time: training.time || '08:00',
    durationHours: parsedDuration.hours,
    durationMinutes: parsedDuration.minutes,
    durationSeconds: parsedDuration.seconds,
    type: training.type || activityTypes[0]?.value || 'running',
    intensity: training.intensity || 'media',
    notes: training.notes || '',
    distance: extractDistance(training.distance || ''),
    pace: extractPace(training.avgPace || ''),
    calories: training.calories !== null && training.calories !== undefined ? training.calories : '',
    avgHR: training.avgHR !== null && training.avgHR !== undefined ? training.avgHR : '',
    maxHR: training.maxHR !== null && training.maxHR !== undefined ? training.maxHR : '',
    elevation: training.elevation !== null && training.elevation !== undefined ? training.elevation : '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert('Por favor ingresa un título para la actividad');
      return;
    }
    
    // Calcular duración total en minutos
    const totalMinutes = (formData.durationHours * 60) + formData.durationMinutes + Math.round(formData.durationSeconds / 60);
    
    // Preparar datos para guardar
    // Para valores numéricos: si está vacío -> null (no guardado), si tiene valor (incluso 0) -> guardar el número
    const parseNumericValue = (value) => {
      if (value === '' || value === null || value === undefined) return null;
      const num = typeof value === 'number' ? value : parseInt(value);
      return isNaN(num) ? null : num;
    };
    
    const saveData = {
      ...formData,
      duration: totalMinutes,
      calories: parseNumericValue(formData.calories),
      avgHR: parseNumericValue(formData.avgHR),
      maxHR: parseNumericValue(formData.maxHR),
      elevation: parseNumericValue(formData.elevation),
    };
    
    onSave(saveData);
  };

  const getTypeMeta = (typeValue) => {
    const found = activityTypes.find(t => t.value === typeValue);
    if (found) return found;
    return { emoji: '📌', label: typeValue || 'Sin tipo', color: '#6b7280', value: typeValue || 'unknown' };
  };

  const inputStyle = { width: '100%', background: '#0b0d0b', border: '1px solid #1c221c', borderRadius: '4px', padding: '6px 10px', color: '#e6ede6', fontSize: '12px', outline: 'none', fontFamily: 'var(--font-sans)', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', fontSize: '11px', fontWeight: 500, color: '#7a917a', marginBottom: '4px' };

  return (
    <div
      style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: '480px', maxWidth: '95vw', zIndex: 50,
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
          <span style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '-0.02em', color: '#e6ede6' }}>Editar entrenamiento</span>
        </div>
        <button onClick={onClose} className="btn-icon" style={{ color: '#7a917a' }}><X size={13} /></button>
      </div>

      {/* Subheader */}
      <div style={{ padding: '8px 16px', borderBottom: '1px solid #1c221c', background: '#141714', flexShrink: 0 }}>
        <p style={{ fontSize: '11px', color: '#7a917a', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{training.title}</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} style={{ flex: 1, overflowY: 'auto', padding: '12px', background: '#0b0d0b', display: 'flex', flexDirection: 'column', gap: '10px' }}>

        <div>
          <label style={labelStyle}>Título</label>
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
            <label style={labelStyle}>Duración (H / Min / Seg)</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px' }}>
              <input type="number" value={formData.durationHours} onChange={(e) => setFormData({ ...formData, durationHours: parseInt(e.target.value) || 0 })} style={{ ...inputStyle, textAlign: 'center' }} min="0" placeholder="H"
                onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
              />
              <input type="number" value={formData.durationMinutes} onChange={(e) => setFormData({ ...formData, durationMinutes: parseInt(e.target.value) || 0 })} style={{ ...inputStyle, textAlign: 'center' }} min="0" max="59" placeholder="M"
                onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
              />
              <input type="number" value={formData.durationSeconds} onChange={(e) => setFormData({ ...formData, durationSeconds: parseInt(e.target.value) || 0 })} style={{ ...inputStyle, textAlign: 'center' }} min="0" max="59" placeholder="S"
                onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <div>
            <label style={labelStyle}>Distancia (km)</label>
            <input type="number" step="0.1" value={formData.distance} onChange={(e) => setFormData({ ...formData, distance: e.target.value })} style={inputStyle} placeholder="Ej: 5.2"
              onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
            />
          </div>
          <div>
            <label style={labelStyle}>Ritmo medio</label>
            <input type="text" value={formData.pace} onChange={(e) => setFormData({ ...formData, pace: e.target.value })} style={inputStyle} placeholder="7:30 /km"
              onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
          <div>
            <label style={labelStyle}>Calorías</label>
            <input type="number" value={formData.calories || ''} onChange={(e) => setFormData({ ...formData, calories: e.target.value === '' ? '' : (isNaN(parseInt(e.target.value)) ? '' : parseInt(e.target.value)) })} style={inputStyle} min="0" placeholder="0"
              onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
            />
          </div>
          <div>
            <label style={labelStyle}>FC Media (bpm)</label>
            <input type="number" value={formData.avgHR || ''} onChange={(e) => setFormData({ ...formData, avgHR: e.target.value === '' ? '' : (isNaN(parseInt(e.target.value)) ? '' : parseInt(e.target.value)) })} style={inputStyle} min="0" max="220" placeholder="0"
              onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
            />
          </div>
          <div>
            <label style={labelStyle}>FC Máx. (bpm)</label>
            <input type="number" value={formData.maxHR || ''} onChange={(e) => setFormData({ ...formData, maxHR: e.target.value === '' ? '' : (isNaN(parseInt(e.target.value)) ? '' : parseInt(e.target.value)) })} style={inputStyle} min="0" max="220" placeholder="0"
              onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
            />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Desnivel (metros)</label>
          <input type="number" value={formData.elevation || ''} onChange={(e) => setFormData({ ...formData, elevation: e.target.value === '' ? '' : (isNaN(parseInt(e.target.value)) ? '' : parseInt(e.target.value)) })} style={inputStyle} placeholder="Ej: 150"
            onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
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
        </div>

        <div>
          <label style={labelStyle}>Notas (opcional)</label>
          <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} style={{ ...inputStyle, resize: 'vertical', minHeight: '64px' }} rows="3" placeholder="Notas adicionales..."
            onFocus={e => e.target.style.borderColor = '#273027'} onBlur={e => e.target.style.borderColor = '#1c221c'}
          />
        </div>

        {/* Footer */}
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

export default TrainingSection;