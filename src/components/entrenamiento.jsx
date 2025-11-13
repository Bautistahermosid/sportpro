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
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Entrenamientos</h1>
            <p className="text-gray-400 mt-1">Gestiona y analiza todas tus sesiones</p>
          </div>
          <button
            onClick={onCreateTraining}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus size={20} />
            Nuevo Entrenamiento
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => (
            <div key={idx} className="bg-gray-900 rounded-xl p-6 border border-gray-800 hover:border-gray-700 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <stat.icon size={24} className="text-white" />
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
              <p className="text-3xl font-bold mb-2">{stat.value}</p>
              <p className="text-green-400 text-sm">{stat.change}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h3 className="text-xl font-bold mb-6">Actividad Semanal</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="day" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Bar dataKey="distancia" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h3 className="text-xl font-bold mb-6">Calorías por Día</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorCalorias" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="day" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="calorias" stroke="#f59e0b" fillOpacity={1} fill="url(#colorCalorias)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Search size={20} className="text-gray-400" />
              <input
                type="text"
                placeholder="Buscar entrenamientos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 w-full md:w-80 focus:outline-none focus:border-blue-500"
              />
            </div>
            
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
              <Filter size={20} className="text-gray-400 flex-shrink-0" />
              {['todos', 'running', 'cycling', 'swimming', 'strength', 'recovery', 'flexibility', 'competition'].map(filter => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
                    activeFilter === filter
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  {filter === 'todos' ? 'Todos' : typeLabels[filter]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="p-6 border-b border-gray-800">
            <h3 className="text-xl font-bold">Historial de Entrenamientos</h3>
            <p className="text-gray-400 text-sm mt-1">{filteredTrainings.length} entrenamientos encontrados</p>
          </div>

          <div className="divide-y divide-gray-800">
            {filteredTrainings.map(training => (
              <div
                key={training.id}
                onClick={() => handleTrainingClick(training)}
                className="p-6 hover:bg-gray-800/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div className={`${typeColors[training.type]} w-14 h-14 rounded-xl flex items-center justify-center text-2xl`}>
                      {typeIcons[training.type]}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1 flex-wrap">
                        <h4 className="font-semibold text-lg">{training.title}</h4>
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
                      <p className="text-sm text-gray-400">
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
                      <p className="text-gray-400 mb-1">Duración</p>
                      <p className="font-semibold flex items-center gap-1">
                        <Clock size={16} />
                        {training.duration}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-400 mb-1">Distancia</p>
                      <p className="font-semibold flex items-center gap-1">
                        <MapPin size={16} />
                        {training.distance}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-400 mb-1">Ritmo</p>
                      <p className="font-semibold flex items-center gap-1">
                        <Zap size={16} />
                        {training.avgPace}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-400 mb-1">FC Media</p>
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
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 overflow-y-auto" onClick={() => setShowDetailModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-4xl w-full border border-gray-800 my-8" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className={`${typeColors[selectedTraining.type]} w-16 h-16 rounded-xl flex items-center justify-center text-3xl`}>
                    {typeIcons[selectedTraining.type]}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{selectedTraining.title}</h2>
                    <p className="text-gray-400">
                      {new Date(selectedTraining.date).toLocaleDateString('es-ES', { 
                        weekday: 'long', 
                        day: 'numeric', 
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
                <button onClick={() => setShowDetailModal(false)} className="text-gray-400 hover:text-white">
                  <Plus size={32} className="rotate-45" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedTraining.completed ? (
                  <span className="bg-green-500/20 text-green-400 text-sm px-3 py-1 rounded-full">
                    Completado
                  </span>
                ) : (
                  <span className="bg-blue-500/20 text-blue-400 text-sm px-3 py-1 rounded-full">
                    Programado
                  </span>
                )}
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  selectedTraining.intensity === 'alta' ? 'bg-red-500/20 text-red-400' :
                  selectedTraining.intensity === 'media' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-green-500/20 text-green-400'
                }`}>
                  Intensidad {selectedTraining.intensity}
                </span>
              </div>
            </div>

            <div className="p-6 border-b border-gray-800">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-400 mb-2">
                    <Clock size={18} />
                    <span className="text-sm">Duración</span>
                  </div>
                  <p className="text-2xl font-bold">{selectedTraining.duration}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-400 mb-2">
                    <MapPin size={18} />
                    <span className="text-sm">Distancia</span>
                  </div>
                  <p className="text-2xl font-bold">{selectedTraining.distance}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-400 mb-2">
                    <Zap size={18} />
                    <span className="text-sm">Ritmo Medio</span>
                  </div>
                  <p className="text-2xl font-bold">{selectedTraining.avgPace}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-400 mb-2">
                    <Flame size={18} />
                    <span className="text-sm">Calorías</span>
                  </div>
                  <p className="text-2xl font-bold">{selectedTraining.calories}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-400 mb-2">
                    <Heart size={18} className="text-red-500" />
                    <span className="text-sm">FC Media</span>
                  </div>
                  <p className="text-2xl font-bold">{selectedTraining.avgHR} bpm</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-400 mb-2">
                    <Heart size={18} className="text-red-600" />
                    <span className="text-sm">FC Máxima</span>
                  </div>
                  <p className="text-2xl font-bold">{selectedTraining.maxHR} bpm</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-400 mb-2">
                    <TrendingUp size={18} />
                    <span className="text-sm">Desnivel</span>
                  </div>
                  <p className="text-2xl font-bold">{selectedTraining.elevation}m</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-400 mb-2">
                    <Wind size={18} />
                    <span className="text-sm">Tipo</span>
                  </div>
                  <p className="text-xl font-bold">{typeLabels[selectedTraining.type]}</p>
                </div>
              </div>
            </div>

            {selectedTraining.splits && (
              <div className="p-6 border-b border-gray-800">
                <h3 className="text-xl font-bold mb-4">Análisis por Kilómetro</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={selectedTraining.splits}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="km" stroke="#9ca3af" />
                    <YAxis yAxisId="left" stroke="#3b82f6" />
                    <YAxis yAxisId="right" orientation="right" stroke="#ef4444" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Legend />
                    <Line 
                      yAxisId="left"
                      type="monotone" 
                      dataKey="time" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      name="Ritmo"
                      dot={{ fill: '#3b82f6', r: 4 }}
                    />
                    <Line 
                      yAxisId="right"
                      type="monotone" 
                      dataKey="hr" 
                      stroke="#ef4444" 
                      strokeWidth={2}
                      name="FC"
                      dot={{ fill: '#ef4444', r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {selectedTraining.hrZones && (
              <div className="p-6 border-b border-gray-800">
                <h3 className="text-xl font-bold mb-4">Zonas de Frecuencia Cardíaca</h3>
                <div className="space-y-3">
                  {selectedTraining.hrZones.map((zone, idx) => (
                    <div key={idx}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">{zone.zone}</span>
                        <span className="text-sm text-gray-400">{zone.minutes} min ({zone.percentage}%)</span>
                      </div>
                      <div className="w-full bg-gray-800 rounded-full h-3">
                        <div 
                          className={`h-3 rounded-full ${
                            idx === 0 ? 'bg-green-500' :
                            idx === 1 ? 'bg-blue-500' :
                            idx === 2 ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}
                          style={{ width: `${zone.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedTraining.completed && (selectedTraining.completionObservations || selectedTraining.fatigueLevel) && (
              <div className="p-6 border-b border-gray-800">
                <h3 className="text-xl font-bold mb-4">Información de Completación</h3>
                {selectedTraining.completionObservations && (
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-300 mb-2">Observaciones:</h4>
                    <p className="text-gray-400 bg-gray-800/50 rounded-lg p-3">{selectedTraining.completionObservations}</p>
                  </div>
                )}
                {selectedTraining.fatigueLevel && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-300 mb-2">Nivel de Cansancio:</h4>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-gray-800/50 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-gray-400 text-sm">Nivel</span>
                          <span className="text-white font-semibold">
                            {selectedTraining.fatigueLevel === '1' && '1 - Muy Bajo'}
                            {selectedTraining.fatigueLevel === '2' && '2 - Bajo'}
                            {selectedTraining.fatigueLevel === '3' && '3 - Medio'}
                            {selectedTraining.fatigueLevel === '4' && '4 - Alto'}
                            {selectedTraining.fatigueLevel === '5' && '5 - Muy Alto'}
                          </span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              selectedTraining.fatigueLevel === '1' || selectedTraining.fatigueLevel === '2' ? 'bg-green-500' :
                              selectedTraining.fatigueLevel === '3' ? 'bg-yellow-500' :
                              'bg-red-500'
                            }`}
                            style={{ width: `${(parseInt(selectedTraining.fatigueLevel) / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {selectedTraining.notes && (
              <div className="p-6 border-b border-gray-800">
                <h3 className="text-xl font-bold mb-2">Notas</h3>
                <p className="text-gray-400">{selectedTraining.notes}</p>
              </div>
            )}

            <div className="p-6 flex gap-3">
              <button 
                onClick={() => {
                  setEditingTraining(selectedTraining);
                  setShowEditModal(true);
                  setShowDetailModal(false);
                }}
                className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg transition-colors font-semibold"
              >
                Editar Entrenamiento
              </button>
              <button 
                onClick={() => {
                  // Exportar datos del entrenamiento como JSON
                  const dataStr = JSON.stringify(selectedTraining, null, 2);
                  const dataBlob = new Blob([dataStr], { type: 'application/json' });
                  const url = URL.createObjectURL(dataBlob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `entrenamiento-${selectedTraining.title.replace(/\s+/g, '-')}-${selectedTraining.date}.json`;
                  link.click();
                  URL.revokeObjectURL(url);
                }}
                className="flex-1 bg-gray-800 hover:bg-gray-700 px-4 py-3 rounded-lg transition-colors font-semibold flex items-center justify-center gap-2"
              >
                <Download size={20} />
                Exportar Datos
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
                className="px-4 py-3 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition-colors font-semibold"
              >
                Eliminar
              </button>
            </div>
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

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-gray-900 rounded-xl p-6 max-w-2xl w-full border border-gray-800 my-8" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold">Editar Entrenamiento</h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-300">
              Título de la Actividad
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              placeholder="Ej: Entrenamiento de Fuerza"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-300">
                Hora
              </label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-300">
                Duración
              </label>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <input
                    type="number"
                    value={formData.durationHours}
                    onChange={(e) => setFormData({ ...formData, durationHours: parseInt(e.target.value) || 0 })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-2 text-white focus:outline-none focus:border-blue-500"
                    min="0"
                    placeholder="H"
                  />
                  <label className="text-xs text-gray-400">Horas</label>
                </div>
                <div>
                  <input
                    type="number"
                    value={formData.durationMinutes}
                    onChange={(e) => setFormData({ ...formData, durationMinutes: parseInt(e.target.value) || 0 })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-2 text-white focus:outline-none focus:border-blue-500"
                    min="0"
                    max="59"
                    placeholder="M"
                  />
                  <label className="text-xs text-gray-400">Min</label>
                </div>
                <div>
                  <input
                    type="number"
                    value={formData.durationSeconds}
                    onChange={(e) => setFormData({ ...formData, durationSeconds: parseInt(e.target.value) || 0 })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-2 text-white focus:outline-none focus:border-blue-500"
                    min="0"
                    max="59"
                    placeholder="S"
                  />
                  <label className="text-xs text-gray-400">Seg</label>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-300">
                Distancia (km)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.distance}
                onChange={(e) => setFormData({ ...formData, distance: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                placeholder="Ej: 5.2"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-300">
                Ritmo Medio
              </label>
              <input
                type="text"
                value={formData.pace}
                onChange={(e) => setFormData({ ...formData, pace: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                placeholder="Ej: 7:30 /km o 20 km/h"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-300">
                Calorías
              </label>
              <input
                type="number"
                value={formData.calories || ''}
                onChange={(e) => setFormData({ ...formData, calories: e.target.value === '' ? '' : (isNaN(parseInt(e.target.value)) ? '' : parseInt(e.target.value)) })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                min="0"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-300">
                FC Media (bpm)
              </label>
              <input
                type="number"
                value={formData.avgHR || ''}
                onChange={(e) => setFormData({ ...formData, avgHR: e.target.value === '' ? '' : (isNaN(parseInt(e.target.value)) ? '' : parseInt(e.target.value)) })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                min="0"
                max="220"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-300">
                FC Máxima (bpm)
              </label>
              <input
                type="number"
                value={formData.maxHR || ''}
                onChange={(e) => setFormData({ ...formData, maxHR: e.target.value === '' ? '' : (isNaN(parseInt(e.target.value)) ? '' : parseInt(e.target.value)) })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                min="0"
                max="220"
                placeholder="0"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-300">
              Desnivel (metros)
            </label>
            <input
              type="number"
              value={formData.elevation || ''}
              onChange={(e) => setFormData({ ...formData, elevation: e.target.value === '' ? '' : (isNaN(parseInt(e.target.value)) ? '' : parseInt(e.target.value)) })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              placeholder="Ej: 150"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-300">
              Tipo de Actividad
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
            >
              {activityTypes.map(type => (
                <option key={type.id} value={type.value}>
                  {type.emoji} {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-300">
              Intensidad
            </label>
            <select
              value={formData.intensity}
              onChange={(e) => setFormData({ ...formData, intensity: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
            >
              <option value="baja">Baja</option>
              <option value="media">Media</option>
              <option value="alta">Alta</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-300">
              Notas (opcional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              rows="3"
              placeholder="Notas adicionales sobre la actividad..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors"
            >
              Guardar Cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TrainingSection;