import React, { useState, useEffect, useRef } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Area, AreaChart, PieChart, Pie, Cell } from 'recharts';
import { Activity, Calendar, TrendingUp, Heart, Zap, Target, Users, Stethoscope, Bell, Settings, Menu, X, Plus, MapPin, Clock, Flame, Trophy, LogOut, User, Loader2, AlertCircle, RefreshCw, Wifi, WifiOff, AlertTriangle, Shield, Clipboard, Video, ChevronDown, Layout, Eye, EyeOff, GripVertical, Save, Trash2, Maximize2, Building2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCalendarEvents } from '../contexts/CalendarEventsContext';
import CalendarView from './CalendarView';
import TrainingSection from './entrenamiento';
import Objetivos from './Objetivos';
import HistorialMedico from './HistorialMedico';
import Configuracion from './Configuracion';
import GestionClubes from './GestionClubes';
import MapaPases from './MapaPases';
import dashboardService from '../services/dashboardService';
const MONTH_MAP = {
  ene: 0,
  feb: 1,
  mar: 2,
  abr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  ago: 7,
  sep: 8,
  sept: 8,
  oct: 9,
  nov: 10,
  dic: 11,
};

const parseMatchDateToISO = (dateStr, timeStr = '00:00') => {
  if (!dateStr) return null;
  const cleaned = dateStr.replace('.', '').trim();
  const parts = cleaned.split(' ');
  const day = parseInt(parts[0], 10);
  const monthToken = (parts[1] || '').slice(0, 4).toLowerCase();
  const monthIndex = MONTH_MAP[monthToken] ?? MONTH_MAP[monthToken.slice(0, 3)];
  if (Number.isNaN(day) || monthIndex === undefined) return null;
  const [hours = '00', minutes = '00'] = (timeStr || '00:00').split(':');
  const now = new Date();
  const candidate = new Date(now.getFullYear(), monthIndex, day, parseInt(hours, 10), parseInt(minutes, 10));
  if (Number.isNaN(candidate.getTime())) return null;
  return candidate.toISOString();
};

const intensityFromImportance = (importance) => {
  if (!importance) return 'media';
  const normalized = importance.toLowerCase();
  if (normalized === 'alta') return 'alta';
  if (normalized === 'baja') return 'baja';
  return 'media';
};

const RELATIVE_TIME_FORMATTER = typeof Intl !== 'undefined' && typeof Intl.RelativeTimeFormat !== 'undefined'
  ? new Intl.RelativeTimeFormat('es', { numeric: 'auto' })
  : null;

const FALLBACK_RELATIVE_TEXT = (diff, unitLabel) => {
  const absolute = Math.abs(diff);
  if (diff === 0) return 'Hace un momento';
  const direction = diff > 0 ? 'En' : 'Hace';
  const label = absolute === 1 ? unitLabel : `${unitLabel}s`;
  return `${direction} ${absolute} ${label}`;
};

const formatRelativeTimeFromISO = (isoString) => {
  if (!isoString) return 'Sin fecha';
  const targetDate = new Date(isoString);
  if (Number.isNaN(targetDate.getTime())) return 'Sin fecha';
  const diffMs = targetDate.getTime() - Date.now();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const month = 30 * day;
  const year = 12 * month;

  const units = [
    { unit: 'year', ms: year, label: 'año' },
    { unit: 'month', ms: month, label: 'mes' },
    { unit: 'day', ms: day, label: 'día' },
    { unit: 'hour', ms: hour, label: 'hora' },
    { unit: 'minute', ms: minute, label: 'minuto' },
  ];

  for (const { unit, ms, label } of units) {
    const value = diffMs / ms;
    if (Math.abs(value) >= 1 || unit === 'minute') {
      const rounded = Math.round(value);
      if (RELATIVE_TIME_FORMATTER) {
        return RELATIVE_TIME_FORMATTER.format(rounded, unit);
      }
      return FALLBACK_RELATIVE_TEXT(rounded, label);
    }
  }

  return 'Hace un momento';
};

// Función para obtener widgets por defecto
const getDefaultWidgets = () => [
  { id: 'stats', name: 'Estadísticas', visible: true, order: 0, size: 'full', type: 'default' },
  { id: 'performance', name: 'Rendimiento del Equipo', visible: true, order: 1, size: 'large', type: 'default' },
  { id: 'radar', name: 'Métricas de Rendimiento', visible: true, order: 2, size: 'small', type: 'default' },
  { id: 'zones', name: 'Zonas del Campo', visible: true, order: 3, size: 'medium', type: 'default' },
  { id: 'upcoming', name: 'Próximos Partidos', visible: true, order: 4, size: 'medium', type: 'default' },
  { id: 'recent', name: 'Partidos Recientes', visible: true, order: 5, size: 'full', type: 'default' },
];

// Opciones de tamaño para widgets
const widgetSizes = {
  small: { cols: 'md:col-span-1 lg:col-span-1', label: 'Pequeño (1/4)' },
  medium: { cols: 'md:col-span-2 lg:col-span-2', label: 'Mediano (2/4)' },
  large: { cols: 'md:col-span-2 lg:col-span-3', label: 'Grande (3/4)' },
  full: { cols: 'md:col-span-2 lg:col-span-4', label: 'Completo (4/4)' },
};

// Fuentes de datos disponibles para widgets personalizados
const dataSourcesConfig = {
  performanceData: {
    label: 'Datos de Rendimiento',
    fields: ['date', 'posesion', 'tiros', 'goles']
  },
  recentMatches: {
    label: 'Partidos Recientes',
    fields: ['opponent', 'result', 'date', 'possession', 'shots']
  },
  teamZones: {
    label: 'Zonas del Campo',
    fields: ['zone', 'tiempo']
  },
  stats: {
    label: 'Estadísticas del Equipo',
    fields: ['matchesPlayed', 'wins', 'draws', 'losses', 'goalsFor', 'goalsAgainst', 'points']
  }
};

// Tipos de gráficos disponibles
const chartTypes = [
  { value: 'line', label: 'Línea', icon: '📈' },
  { value: 'bar', label: 'Barras', icon: '📊' },
  { value: 'area', label: 'Área', icon: '📉' },
  { value: 'pie', label: 'Circular', icon: '🥧' },
  { value: 'radar', label: 'Radar', icon: '🎯' },
];

const ATHLETES_LIST = [
  { id: 1, name: 'Juan Pérez', position: 'Delantero', number: 9 },
  { id: 2, name: 'Carlos Rodríguez', position: 'Mediocampista', number: 8 },
  { id: 3, name: 'Miguel García', position: 'Defensor', number: 4 },
  { id: 4, name: 'Luis Martínez', position: 'Portero', number: 1 },
  { id: 5, name: 'Andrés López', position: 'Delantero', number: 7 },
];

const SportsDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const { user, selectedTeam, selectTeam, logout, isCT, isDeportista, hasAccessToLocation } = useAuth();
  const { calendarEvents, addEvent } = useCalendarEvents();
  const [teamSelectorOpen, setTeamSelectorOpen] = useState(false);
  
  const [addGoalTrigger, setAddGoalTrigger] = useState(0);
  const [createClubTrigger, setCreateClubTrigger] = useState(0);
  const [addInjuryTrigger, setAddInjuryTrigger] = useState(0);
  const [medicalWidgetConfigTrigger, setMedicalWidgetConfigTrigger] = useState(0);
  const [selectedAthlete, setSelectedAthlete] = useState('all');
  
  // Estados para gestión de widgets
  const [showWidgetConfig, setShowWidgetConfig] = useState(false);
  const [showNewWidgetModal, setShowNewWidgetModal] = useState(false);
  const [draggedWidget, setDraggedWidget] = useState(null);
  const [widgets, setWidgets] = useState(() => {
    const saved = localStorage.getItem('dashboardWidgets');
    if (saved) {
      try {
        const parsedWidgets = JSON.parse(saved);
        // Migrar widgets antiguos sin el campo 'type'
        const migratedWidgets = parsedWidgets.map(w => ({
          ...w,
          type: w.type || 'default' // Agregar type si no existe
        }));
        // Guardar la versión migrada
        localStorage.setItem('dashboardWidgets', JSON.stringify(migratedWidgets));
        return migratedWidgets;
      } catch {
        return getDefaultWidgets();
      }
    }
    return getDefaultWidgets();
  });
  
  // Estado para crear nuevo widget personalizado
  const [newWidgetConfig, setNewWidgetConfig] = useState({
    name: '',
    dataSource: '',
    chartType: 'line',
    xAxis: '',
    yAxis: '',
    size: 'medium',
    color: '#3b82f6'
  });
  
  // Estados para datos de la API // Controla si se usan datos de API o manuales
  const [teamInfo, setTeamInfo] = useState(null);
  const [standings, setStandings] = useState([]);
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [recentMatches, setRecentMatches] = useState([]);
  const [performanceData, setPerformanceData] = useState([]);
  
  // Estados para el campo de juego
  const [selectedSport, setSelectedSport] = useState('football');
  const [selectedFormation, setSelectedFormation] = useState('4-4-2');
  const [playersOnField, setPlayersOnField] = useState([]);
  const [draggedPlayer, setDraggedPlayer] = useState(null);
  const [showNewMatchModal, setShowNewMatchModal] = useState(false);
  const [newMatchData, setNewMatchData] = useState({
    opponent: '',
    date: '',
    time: '20:00',
    venue: '',
    importance: 'Media',
    competitionType: 'Liga',
    duration: '90',
  });
  const [newMatchError, setNewMatchError] = useState('');
  const [calendarAddRequest, setCalendarAddRequest] = useState(null);
  const [calendarViewEvent, setCalendarViewEvent] = useState(null); // Para abrir un evento específico
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState(() => [
    {
      id: 'welcome',
      title: 'Bienvenido a SportsPro',
      message: 'Revisa tu calendario y objetivos para mantenerte al día.',
      type: 'info',
      read: false,
      timestamp: new Date().toISOString(),
      auto: false,
    },
    {
      id: 'config-reminder',
      title: 'Personaliza tu experiencia',
      message: 'Actualiza tus preferencias en Configuración para recibir alertas relevantes.',
      type: 'settings',
      read: true,
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      auto: false,
    },
  ]);
  const notificationsRef = useRef(null);
  const unreadCount = notifications.filter(notification => !notification.read).length;
  
  // Configuración dinámica basada en el equipo seleccionado
  const COUNTRY = 'Argentina';
  const TEAM_NAME = selectedTeam?.location || 'Morón';
  const SEASON = 2025;
  
  // IDs específicos de la Primera Nacional y Morón (por ahora hardcodeado, se puede hacer dinámico)
  const LEAGUE_ID = 129; // Primera Nacional
  const TEAM_ID = 6979; // Morón (se puede hacer dinámico según el equipo seleccionado)

  // Datos de jugadores
  const [players, setPlayers] = useState([
    { id: 1, name: 'García, Juan', position: 'POR', number: 1, status: 'available', dorsal: '1' },
    { id: 2, name: 'Martínez, Carlos', position: 'DFC', number: 2, status: 'available', dorsal: '2' },
    { id: 3, name: 'Rodríguez, Luis', position: 'DFC', number: 3, status: 'available', dorsal: '3' },
    { id: 4, name: 'Pérez, Miguel', position: 'LI', number: 4, status: 'available', dorsal: '4' },
    { id: 5, name: 'López, Fernando', position: 'LD', number: 5, status: 'injured', dorsal: '5' },
    { id: 6, name: 'González, Diego', position: 'MC', number: 6, status: 'available', dorsal: '6' },
    { id: 7, name: 'Sánchez, Pablo', position: 'MC', number: 7, status: 'suspended', dorsal: '7' },
    { id: 8, name: 'Fernández, Mateo', position: 'MC', number: 8, status: 'available', dorsal: '8' },
    { id: 9, name: 'Romero, Alejandro', position: 'MC', number: 9, status: 'available', dorsal: '9' },
    { id: 10, name: 'Torres, Martín', position: 'DC', number: 10, status: 'available', dorsal: '10' },
    { id: 11, name: 'Ramírez, Lucas', position: 'DC', number: 11, status: 'available', dorsal: '11' },
    { id: 12, name: 'Silva, Nicolás', position: 'POR', number: 12, status: 'available', dorsal: '12' },
    { id: 13, name: 'Díaz, Santiago', position: 'DFC', number: 13, status: 'injured', dorsal: '13' },
    { id: 14, name: 'Morales, Gabriel', position: 'MC', number: 14, status: 'available', dorsal: '14' },
    { id: 15, name: 'Castro, Andrés', position: 'DC', number: 15, status: 'available', dorsal: '15' },
  ]);

  // Formaciones predefinidas según deporte
  const formations = {
    football: {
      '4-4-2': [
        { position: 'POR', x: 50, y: 90 },
        { position: 'LI', x: 15, y: 70 },
        { position: 'DFC', x: 35, y: 70 },
        { position: 'DFC', x: 65, y: 70 },
        { position: 'LD', x: 85, y: 70 },
        { position: 'MC', x: 20, y: 45 },
        { position: 'MC', x: 45, y: 45 },
        { position: 'MC', x: 55, y: 45 },
        { position: 'MC', x: 80, y: 45 },
        { position: 'DC', x: 40, y: 20 },
        { position: 'DC', x: 60, y: 20 },
      ],
      '4-3-3': [
        { position: 'POR', x: 50, y: 90 },
        { position: 'LI', x: 15, y: 70 },
        { position: 'DFC', x: 35, y: 70 },
        { position: 'DFC', x: 65, y: 70 },
        { position: 'LD', x: 85, y: 70 },
        { position: 'MC', x: 30, y: 50 },
        { position: 'MC', x: 50, y: 50 },
        { position: 'MC', x: 70, y: 50 },
        { position: 'DC', x: 20, y: 20 },
        { position: 'DC', x: 50, y: 15 },
        { position: 'DC', x: 80, y: 20 },
      ],
      '3-5-2': [
        { position: 'POR', x: 50, y: 90 },
        { position: 'DFC', x: 25, y: 70 },
        { position: 'DFC', x: 50, y: 70 },
        { position: 'DFC', x: 75, y: 70 },
        { position: 'LI', x: 10, y: 45 },
        { position: 'MC', x: 30, y: 45 },
        { position: 'MC', x: 50, y: 45 },
        { position: 'MC', x: 70, y: 45 },
        { position: 'LD', x: 90, y: 45 },
        { position: 'DC', x: 35, y: 20 },
        { position: 'DC', x: 65, y: 20 },
      ],
    },
    basketball: {
      '2-1-2': [
        { position: 'Base', x: 50, y: 80 },
        { position: 'Escolta', x: 25, y: 60 },
        { position: 'Alero', x: 75, y: 60 },
        { position: 'Ala-Pívot', x: 35, y: 30 },
        { position: 'Pívot', x: 65, y: 30 },
      ],
    },
    handball: {
      '6-0': [
        { position: 'POR', x: 50, y: 90 },
        { position: 'EI', x: 15, y: 50 },
        { position: 'LI', x: 30, y: 50 },
        { position: 'C', x: 50, y: 50 },
        { position: 'LD', x: 70, y: 50 },
        { position: 'ED', x: 85, y: 50 },
        { position: 'P', x: 50, y: 20 },
      ],
    },
  };

  // Datos manuales por defecto (Morón)
  const defaultManualData = {
    teamInfo: {
      name: 'Morón',
      season: `${SEASON}-${SEASON + 1}`,
      league: 'Primera Nacional',
      position: 8,
      points: 18,
      matchesPlayed: 12,
      wins: 5,
      draws: 3,
      losses: 4,
      goalsFor: 15,
      goalsAgainst: 12,
      goalDifference: 3
    },
    performanceData: [
      { date: '15 Ene', posesion: 58, tiros: 12, goles: 2 },
      { date: '22 Ene', posesion: 62, tiros: 15, goles: 3 },
      { date: '29 Ene', posesion: 55, tiros: 8, goles: 1 },
      { date: '5 Feb', posesion: 65, tiros: 18, goles: 4 },
      { date: '12 Feb', posesion: 60, tiros: 14, goles: 2 },
      { date: '19 Feb', posesion: 68, tiros: 16, goles: 3 },
      { date: '26 Feb', posesion: 58, tiros: 12, goles: 2 },
    ],
    upcomingMatches: [
      { id: 1, type: 'Liga', opponent: 'Almirante Brown', date: '5 Mar', time: '20:00', venue: 'Estadio Francisco Urbano', importance: 'Alta' },
      { id: 2, type: 'Liga', opponent: 'Temperley', date: '12 Mar', time: '18:30', venue: 'Visitante', importance: 'Media' },
      { id: 3, type: 'Liga', opponent: 'Gimnasia (Jujuy)', date: '19 Mar', time: '20:00', venue: 'Estadio Francisco Urbano', importance: 'Media' },
    ],
    recentMatches: [
      { opponent: 'Chacarita Juniors', result: '2-1', date: 'Hace 3 días', possession: '58%', shots: 12 },
      { opponent: 'San Martín (Tucumán)', result: '1-0', date: 'Hace 1 semana', possession: '52%', shots: 8 },
      { opponent: 'Defensa y Justicia', result: '3-0', date: 'Hace 2 semanas', possession: '65%', shots: 15 },
    ]
  };

  const loadDashboardData = async (teamId) => {
    try {
      const [stats, perf, upcoming, recent] = await Promise.all([
        dashboardService.getTeamStats(teamId),
        dashboardService.getPerformanceData(teamId),
        dashboardService.getUpcomingMatches(teamId),
        dashboardService.getRecentMatches(teamId),
      ]);
      setTeamInfo(stats);
      setPerformanceData(perf);
      setUpcomingMatches(upcoming);
      setRecentMatches(recent);
    } catch (error) {
      console.error('Error al cargar datos reales del dashboard, usando simulados:', error);
      setTeamInfo(defaultManualData.teamInfo);
      setPerformanceData(defaultManualData.performanceData);
      setUpcomingMatches(defaultManualData.upcomingMatches);
      setRecentMatches(defaultManualData.recentMatches);
    }
  };

  // Cargar datos reales cuando cambia la categoría seleccionada
  useEffect(() => {
    if (selectedTeam?.id) {
      loadDashboardData(selectedTeam.id);
    } else {
      setTeamInfo(defaultManualData.teamInfo);
      setPerformanceData(defaultManualData.performanceData);
      setUpcomingMatches(defaultManualData.upcomingMatches);
      setRecentMatches(defaultManualData.recentMatches);
    }
  }, [selectedTeam]);

  // Debug: Log widgets cuando cambien
  useEffect(() => {
    console.log('Widgets actuales:', widgets);
    console.log('Widgets visibles:', getVisibleWidgets());
  }, [widgets]);

    // Funciones para el campo de juego
  const applyFormation = (formation) => {
    const formationPositions = formations[selectedSport]?.[formation] || [];
    const availablePlayers = players.filter(p => p.status === 'available');
    
    const newPlayersOnField = formationPositions.map((pos, index) => {
      if (availablePlayers[index]) {
        return {
          ...availablePlayers[index],
          x: pos.x,
          y: pos.y,
          fieldPosition: pos.position
        };
      }
      return null;
    }).filter(Boolean);
    
    setPlayersOnField(newPlayersOnField);
    setSelectedFormation(formation);
  };

  // Funciones para gestión de widgets
  const toggleWidgetVisibility = (widgetId) => {
    setWidgets(prev => {
      const updated = prev.map(w => 
        w.id === widgetId ? { ...w, visible: !w.visible } : w
      );
      localStorage.setItem('dashboardWidgets', JSON.stringify(updated));
      return updated;
    });
  };

  const handleWidgetDragStart = (widget) => {
    setDraggedWidget(widget);
  };

  const handleWidgetDragOver = (e) => {
    e.preventDefault();
  };

  const handleWidgetDrop = (targetWidget) => {
    if (!draggedWidget || draggedWidget.id === targetWidget.id) {
      setDraggedWidget(null);
      return;
    }

    setWidgets(prev => {
      const draggedIndex = prev.findIndex(w => w.id === draggedWidget.id);
      const targetIndex = prev.findIndex(w => w.id === targetWidget.id);
      
      const updated = [...prev];
      const [removed] = updated.splice(draggedIndex, 1);
      updated.splice(targetIndex, 0, removed);
      
      // Actualizar el orden
      const reordered = updated.map((w, idx) => ({ ...w, order: idx }));
      
      localStorage.setItem('dashboardWidgets', JSON.stringify(reordered));
      return reordered;
    });
    
    setDraggedWidget(null);
  };

  const resetWidgets = () => {
    const defaultWidgets = getDefaultWidgets();
    setWidgets(defaultWidgets);
    localStorage.setItem('dashboardWidgets', JSON.stringify(defaultWidgets));
  };

  const saveWidgetConfig = () => {
    setShowWidgetConfig(false);
  };

  const getVisibleWidgets = () => {
    return widgets
      .filter(w => w.visible)
      .sort((a, b) => a.order - b.order);
  };

  // Funciones para widgets personalizados
  const handleNewWidgetChange = (field) => (event) => {
    setNewWidgetConfig(prev => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const createCustomWidget = () => {
    if (!newWidgetConfig.name || !newWidgetConfig.dataSource || !newWidgetConfig.xAxis || !newWidgetConfig.yAxis) {
      alert('Por favor completa todos los campos requeridos');
      return;
    }

    const newWidget = {
      id: `custom-${Date.now()}`,
      name: newWidgetConfig.name,
      visible: true,
      order: widgets.length,
      size: newWidgetConfig.size,
      type: 'custom',
      config: {
        dataSource: newWidgetConfig.dataSource,
        chartType: newWidgetConfig.chartType,
        xAxis: newWidgetConfig.xAxis,
        yAxis: newWidgetConfig.yAxis,
        color: newWidgetConfig.color
      }
    };

    setWidgets(prev => {
      const updated = [...prev, newWidget];
      localStorage.setItem('dashboardWidgets', JSON.stringify(updated));
      return updated;
    });

    setShowNewWidgetModal(false);
    setNewWidgetConfig({
      name: '',
      dataSource: '',
      chartType: 'line',
      xAxis: '',
      yAxis: '',
      size: 'medium',
      color: '#3b82f6'
    });
  };

  const deleteCustomWidget = (widgetId) => {
    setWidgets(prev => {
      const updated = prev.filter(w => w.id !== widgetId);
      localStorage.setItem('dashboardWidgets', JSON.stringify(updated));
      return updated;
    });
  };

  const changeWidgetSize = (widgetId, newSize) => {
    setWidgets(prev => {
      const updated = prev.map(w => 
        w.id === widgetId ? { ...w, size: newSize } : w
      );
      localStorage.setItem('dashboardWidgets', JSON.stringify(updated));
      return updated;
    });
  };

  // Función para obtener datos del widget personalizado
  const getCustomWidgetData = (config) => {
    const dataSource = config.dataSource;
    let data = [];

    switch (dataSource) {
      case 'performanceData':
        data = performanceData;
        break;
      case 'recentMatches':
        data = recentMatches.map((match, idx) => ({
          ...match,
          index: idx + 1,
          goalsScored: parseInt(match.result?.split('-')[0] || 0),
          goalsConceded: parseInt(match.result?.split('-')[1] || 0)
        }));
        break;
      case 'teamZones':
        data = teamZones;
        break;
      case 'stats':
        data = [currentTeamInfo];
        break;
      default:
        data = [];
    }

    return data;
  };

  // Componente para renderizar widget personalizado
  const CustomWidget = ({ widget }) => {
    const data = getCustomWidgetData(widget.config);
    const { chartType, xAxis, yAxis, color } = widget.config;

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

    const renderChart = () => {
      if (!data || data.length === 0) {
        return (
          <div className="flex items-center justify-center h-64 text-gray-400">
            <p>No hay datos disponibles</p>
          </div>
        );
      }

      switch (chartType) {
        case 'line':
          return (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey={xAxis} stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }} />
                <Legend />
                <Line type="monotone" dataKey={yAxis} stroke={color} strokeWidth={2} dot={{ fill: color }} />
              </LineChart>
            </ResponsiveContainer>
          );

        case 'bar':
          return (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey={xAxis} stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }} />
                <Legend />
                <Bar dataKey={yAxis} fill={color} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          );

        case 'area':
          return (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={data}>
                <defs>
                  <linearGradient id={`color-${widget.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={color} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey={xAxis} stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }} />
                <Legend />
                <Area type="monotone" dataKey={yAxis} stroke={color} fillOpacity={1} fill={`url(#color-${widget.id})`} />
              </AreaChart>
            </ResponsiveContainer>
          );

        case 'pie':
          return (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data}
                  dataKey={yAxis}
                  nameKey={xAxis}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          );

        case 'radar':
          return (
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={data}>
                <PolarGrid stroke="#374151" />
                <PolarAngleAxis dataKey={xAxis} stroke="#9ca3af" />
                <PolarRadiusAxis stroke="#9ca3af" />
                <Radar name={yAxis} dataKey={yAxis} stroke={color} fill={color} fillOpacity={0.5} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          );

        default:
          return <p className="text-gray-400">Tipo de gráfico no soportado</p>;
      }
    };

    return (
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <GripVertical size={20} className="text-gray-600" />
            {widget.name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 bg-purple-500/20 text-purple-300 px-2 py-1 rounded">
              Personalizado
            </span>
          </div>
        </div>
        {renderChart()}
      </div>
    );
  };

  const handleDragStart = (player) => {
    setDraggedPlayer(player);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    if (draggedPlayer) {
      const playerAlreadyOnField = playersOnField.find(p => p.id === draggedPlayer.id);
      
      if (playerAlreadyOnField) {
        // Mover jugador existente
        setPlayersOnField(playersOnField.map(p => 
          p.id === draggedPlayer.id ? { ...p, x, y } : p
        ));
      } else {
        // Agregar nuevo jugador
        setPlayersOnField([...playersOnField, { ...draggedPlayer, x, y }]);
      }
      setDraggedPlayer(null);
    }
  };

  const removePlayerFromField = (playerId) => {
    setPlayersOnField(playersOnField.filter(p => p.id !== playerId));
  };

  const getPlayerStatusIcon = (status) => {
    if (status === 'injured') return <Heart className="text-red-500" size={16} />;
    if (status === 'suspended') return <Shield className="text-yellow-500" size={16} />;
    return null;
  };

  const getPlayerStatusColor = (status) => {
    if (status === 'injured') return 'border-red-500 bg-red-500/10';
    if (status === 'suspended') return 'border-yellow-500 bg-yellow-500/10';
    return 'border-green-500 bg-green-500/10';
  };

  const teamZones = [
    { zone: 'Defensa', tiempo: 35, color: '#10b981' },
    { zone: 'Mediocampo', tiempo: 45, color: '#3b82f6' },
    { zone: 'Ataque', tiempo: 30, color: '#f59e0b' },
    { zone: 'Transiciones', tiempo: 20, color: '#ef4444' },
    { zone: 'Set Pieces', tiempo: 10, color: '#991b1b' },
  ];

  const radarData = [
    { metric: 'Posesión', value: 85, fullMark: 100 },
    { metric: 'Precisión Pases', value: 88, fullMark: 100 },
    { metric: 'Finalización', value: 75, fullMark: 100 },
    { metric: 'Defensa', value: 82, fullMark: 100 },
    { metric: 'Transiciones', value: 78, fullMark: 100 },
    { metric: 'Intensidad', value: 90, fullMark: 100 },
  ];

  useEffect(() => {
    if (!notificationsOpen) return;

    const handleClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [notificationsOpen]);

  // Cerrar selector de equipos al hacer click fuera
  useEffect(() => {
    if (!teamSelectorOpen) return;

    const handleClickOutside = (event) => {
      if (!event.target.closest('.team-selector-container')) {
        setTeamSelectorOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [teamSelectorOpen]);

  useEffect(() => {
    if (!Array.isArray(upcomingMatches) || upcomingMatches.length === 0) return;

    setNotifications((prev) => {
      const previousMap = new Map(prev.map(notification => [notification.id, notification]));

      const autoNotifications = upcomingMatches.slice(0, 3).map((match, index) => {
        const iso = parseMatchDateToISO(match.date, match.time);
        const id = `match-${match.id ?? `${match.opponent}-${index}`}`;
        const previous = previousMap.get(id);

        return {
          id,
          title: `Próximo partido vs ${match.opponent}`,
          message: `${match.venue || 'Por definir'} • ${match.date} • ${match.time}`,
          type: 'match',
          read: previous?.read ?? false,
          timestamp: iso ?? previous?.timestamp ?? new Date().toISOString(),
          auto: true,
        };
      });

      const manualNotifications = prev.filter(notification => !notification.auto);
      const merged = [...manualNotifications, ...autoNotifications];
      merged.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      return merged;
    });
  }, [upcomingMatches]);

  const handleToggleNotifications = () => {
    setNotificationsOpen(prev => !prev);
  };

  const handleNotificationClick = (id) => {
    setNotifications(prev => prev.map(notification =>
      notification.id === id ? { ...notification, read: true } : notification
    ));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(notification => ({ ...notification, read: true })));
  };

  // Información del equipo por defecto si no hay datos de la API
  const currentTeamInfo = teamInfo || {
    name: selectedTeam ? selectedTeam.name : (isCT() ? `${TEAM_NAME}` : `${user?.username || 'Deportista'}`),
    season: `${SEASON}-${SEASON + 1}`,
    league: 'Primera Nacional',
    position: 0,
    points: 0,
    matchesPlayed: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0
  };

  const stats = isCT() ? [
    { label: 'Partidos Jugados', value: currentTeamInfo.matchesPlayed, change: `${currentTeamInfo.wins}G-${currentTeamInfo.draws}E-${currentTeamInfo.losses}P`, icon: Activity, color: 'bg-blue-500' },
    { label: 'Goles a Favor', value: currentTeamInfo.goalsFor, change: `+${currentTeamInfo.goalDifference}`, icon: Target, color: 'bg-green-500' },
    { label: 'Puntos Liga', value: currentTeamInfo.points, change: `#${currentTeamInfo.position}`, icon: Trophy, color: 'bg-yellow-500' },
    { label: 'Goles Concedidos', value: currentTeamInfo.goalsAgainst, change: currentTeamInfo.matchesPlayed > 0 ? `${(currentTeamInfo.goalsAgainst / currentTeamInfo.matchesPlayed).toFixed(1)} promedio` : '0 promedio', icon: Heart, color: 'bg-red-500' },
  ] : [
    { label: 'Partidos Jugados', value: currentTeamInfo.matchesPlayed, change: `${currentTeamInfo.wins}G-${currentTeamInfo.draws}E-${currentTeamInfo.losses}P`, icon: Activity, color: 'bg-blue-500' },
    { label: 'Goles Marcados', value: currentTeamInfo.goalsFor, change: `+${currentTeamInfo.goalDifference}`, icon: Target, color: 'bg-green-500' },
    { label: 'Puntos Liga', value: currentTeamInfo.points, change: `#${currentTeamInfo.position}`, icon: Trophy, color: 'bg-yellow-500' },
    { label: 'Minutos Jugados', value: 720, change: '90 promedio', icon: Clock, color: 'bg-purple-500' },
  ];

  const calendarMatches = React.useMemo(() => {
    const now = new Date();
    const matches = [];

    Object.entries(calendarEvents || {}).forEach(([dateKey, events]) => {
      events.forEach(event => {
        if (event.type !== 'competition') return;
        const dateObj = new Date(`${dateKey}T${event.time || '00:00'}`);
        if (Number.isNaN(dateObj.getTime())) return;
        if (dateObj < now) return;

        matches.push({
          id: `calendar-${event.id}`,
          type: event.matchType || 'Calendario',
          opponent: event.title?.replace(/^Partido\s+vs\s+/i, '').trim() || event.title || 'Partido',
          date: dateObj.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
          time: event.time ? dateObj.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : 'Por definir',
          venue: event.notes || 'Por definir',
          importance: event.importance || (event.intensity ? event.intensity.charAt(0).toUpperCase() + event.intensity.slice(1) : 'Media'),
          rawDate: dateObj.toISOString(),
          source: 'calendar',
        });
      });
    });

    return matches.sort((a, b) => new Date(a.rawDate) - new Date(b.rawDate));
  }, [calendarEvents]);

  const displayedUpcomingMatches = React.useMemo(() => {
    const enrichedUpcoming = upcomingMatches.map(match => {
      if (match.source === 'calendar') return match;
      const rawDate = match.rawDate || parseMatchDateToISO(match.date, match.time);
      return { ...match, rawDate };
    });

    const combined = [...enrichedUpcoming];

    calendarMatches.forEach(calMatch => {
      const duplicate = combined.some(existing =>
        existing.source === 'calendar'
          ? existing.rawDate === calMatch.rawDate && existing.opponent === calMatch.opponent
          : existing.rawDate && calMatch.rawDate && new Date(existing.rawDate).getTime() === new Date(calMatch.rawDate).getTime() && existing.opponent === calMatch.opponent
      );
      if (!duplicate) {
        combined.push(calMatch);
      }
    });

    return combined.sort((a, b) => {
      const dateA = a.rawDate ? new Date(a.rawDate).getTime() : Infinity;
      const dateB = b.rawDate ? new Date(b.rawDate).getTime() : Infinity;
      if (dateA === dateB) return 0;
      return dateA - dateB;
    });
  }, [upcomingMatches, calendarMatches]);

  const handleOpenNewMatchModal = () => {
    setNewMatchError('');
    setShowNewMatchModal(true);
  };

  const handleCloseNewMatchModal = () => {
    setShowNewMatchModal(false);
    setNewMatchError('');
  };

  const handleNewMatchChange = (field) => (event) => {
    setNewMatchData(prev => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleNewMatchSubmit = (event) => {
    event.preventDefault();
    if (!newMatchData.opponent.trim()) {
      setNewMatchError('Ingresa un rival para el partido.');
      return;
    }
    if (!newMatchData.date) {
      setNewMatchError('Selecciona una fecha para el partido.');
      return;
    }
    if (!newMatchData.time) {
      setNewMatchError('Selecciona un horario para el partido.');
      return;
    }

    const matchDate = new Date(`${newMatchData.date}T${newMatchData.time}`);
    if (Number.isNaN(matchDate.getTime())) {
      setNewMatchError('La fecha u hora seleccionada no es válida.');
      return;
    }

    const eventId = Date.now();

    addEvent(newMatchData.date, {
      id: eventId,
      title: `Partido vs ${newMatchData.opponent.trim()}`,
      time: newMatchData.time,
      duration: `${newMatchData.duration || '90'} min`,
      type: 'competition',
      intensity: intensityFromImportance(newMatchData.importance),
      importance: newMatchData.importance,
      matchType: newMatchData.competitionType,
      notes: newMatchData.venue,
      completed: false,
    });

    setShowNewMatchModal(false);
    setNewMatchData({
      opponent: '',
      date: '',
      time: '20:00',
      venue: '',
      importance: 'Media',
      competitionType: 'Liga',
      duration: '90',
    });
    setNewMatchError('');
    setActiveTab('calendar');
  };

  const handleCreateTraining = () => {
    const now = new Date();
    setCalendarAddRequest({
      id: Date.now(),
      date: now.toISOString(),
    });
    setActiveTab('calendar');
  };

  const NavItem = ({ icon: Icon, label, active, onClick }) => (
    <button
      onClick={onClick}
      className={`linear-nav-item tooltip-rail${active ? ' active' : ''}`}
      data-tooltip={label}
      title={label}
    >
      <Icon size={14} className="nav-icon" />
      <span className="nav-label">{label}</span>
    </button>
  );

  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)', overflow: 'hidden' }}>

      {/* ── Sidebar Rail ────────────────────────────────── */}
      <aside className={`linear-sidebar ${sidebarOpen ? 'expanded' : 'rail'}`}>
        {/* Logo + Toggle */}
        <div style={{ padding: '10px 8px 6px', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border)', marginBottom: '4px', flexShrink: 0 }}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="btn-icon"
            title={sidebarOpen ? 'Colapsar' : 'Expandir'}
            style={{ flexShrink: 0 }}
          >
            <Activity size={14} style={{ color: 'var(--accent)' }} />
          </button>
          <span className="nav-label" style={{ fontWeight: 600, fontSize: '13px', letterSpacing: '-0.02em', color: 'var(--text-primary)', userSelect: 'none', fontFamily: 'var(--font-serif)' }}>SportsPro</span>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '4px 6px', display: 'flex', flexDirection: 'column', gap: '1px', overflowY: 'auto', overflowX: 'hidden' }}>
          <NavItem icon={TrendingUp} label="Dashboard"      active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <NavItem icon={Calendar}   label="Calendario"     active={activeTab === 'calendar'}  onClick={() => setActiveTab('calendar')} />
          <NavItem icon={Activity}   label="Entrenamientos" active={activeTab === 'training'}  onClick={() => setActiveTab('training')} />
          <NavItem icon={Target}     label="Objetivos"      active={activeTab === 'goals'}     onClick={() => setActiveTab('goals')} />

          {(isCT() || isAdmin()) && (
            <>
              <div style={{ margin: '4px 2px', borderTop: '1px solid var(--border)' }} />
              <NavItem icon={Clipboard}  label="Alineación"     active={activeTab === 'lineup'}   onClick={() => setActiveTab('lineup')} />
              <NavItem icon={Building2}  label="Organización"         active={activeTab === 'clubes'}   onClick={() => setActiveTab('clubes')} />
              <NavItem icon={MapPin}     label="Mapa de Pases" active={activeTab === 'pasemap'}  onClick={() => setActiveTab('pasemap')} />
            </>
          )}

          <div style={{ margin: '4px 2px', borderTop: '1px solid var(--border)' }} />
          <NavItem icon={Stethoscope} label="Historial Médico" active={activeTab === 'medical'}  onClick={() => setActiveTab('medical')} />
          <NavItem icon={Settings}    label="Configuración"    active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        </nav>

        {/* User bottom */}
        <div style={{ padding: '6px 8px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <div style={{ width: '22px', height: '22px', background: 'linear-gradient(135deg,#5CF281,#22c55e)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <User size={11} style={{ color: '#0b0d0b' }} />
          </div>
          <div className="nav-label" style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '11px', fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.username}</div>
            <div style={{ fontSize: '10px', color: 'var(--text-faint)' }}>{isCT() ? 'Entrenador' : 'Deportista'}</div>
          </div>
          <button onClick={logout} className="btn-icon nav-label" title="Cerrar sesión" style={{ flexShrink: 0 }}>
            <LogOut size={12} />
          </button>
        </div>
      </aside>

      {/* ── Main Content ────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0, marginRight: showWidgetConfig ? '420px' : '0', transition: 'margin-right 0.32s cubic-bezier(0.4, 0, 0.2, 1)' }}>

        {/* Header */}
        <header className="linear-header">
          {/* Left: team info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)', whiteSpace: 'nowrap', fontFamily: 'var(--font-sans)' }}>{currentTeamInfo.name}</span>
              </div>
            </div>

            {/* Team Selector */}
            {isCT() && user?.teams && user.teams.length > 1 && (
              <div className="relative team-selector-container" style={{ marginLeft: '4px' }}>
                <button
                  onClick={() => setTeamSelectorOpen(!teamSelectorOpen)}
                  className="btn-ghost"
                  style={{ gap: '4px', padding: '3px 8px' }}
                >
                  <Users size={11} />
                  <span style={{ fontSize: '11px' }}>{selectedTeam?.name || 'Equipo'}</span>
                  <ChevronDown size={10} style={{ transform: teamSelectorOpen ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }} />
                </button>
                {teamSelectorOpen && (
                  <div className="animate-scaleIn" style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, width: '180px', background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', boxShadow: '0 8px 24px rgba(0,0,0,0.4)', zIndex: 50 }}>
                    <div style={{ padding: '4px' }}>
                      <div style={{ fontSize: '10px', color: 'var(--text-faint)', padding: '4px 8px 2px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Equipos</div>
                      {user.teams.map((team) => (
                        <button key={team.id} onClick={() => { selectTeam(team); setTeamSelectorOpen(false); }}
                          style={{ width: '100%', textAlign: 'left', padding: '5px 8px', borderRadius: 'var(--radius)', fontSize: '12px', background: selectedTeam?.id === team.id ? 'var(--accent-muted)' : 'transparent', color: selectedTeam?.id === team.id ? 'var(--accent)' : 'var(--text-muted)', border: 'none', cursor: 'pointer' }}
                        >
                          {team.name}
                          {team.location && <div style={{ fontSize: '10px', opacity: 0.6 }}>{team.location}</div>}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>

            {activeTab === 'training' && (
              <button
                onClick={handleCreateTraining}
                className="linear-button-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', fontSize: '11px', height: '28px', borderRadius: 'var(--radius)' }}
              >
                <Plus size={12} />
                Nuevo Entrenamiento
              </button>
            )}

            {activeTab === 'goals' && (
              <button
                onClick={() => setAddGoalTrigger(prev => prev + 1)}
                className="linear-button-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', fontSize: '11px', height: '28px', borderRadius: 'var(--radius)' }}
              >
                <Plus size={12} />
                Nuevo Objetivo
              </button>
            )}

            {activeTab === 'clubes' && (user?.role !== 'ct' || user?.username === 'admin') && (
              <button
                onClick={() => setCreateClubTrigger(prev => prev + 1)}
                className="linear-button-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', fontSize: '11px', height: '28px', borderRadius: 'var(--radius)' }}
              >
                <Plus size={12} />
                Nueva Organización
              </button>
            )}

            {activeTab === 'medical' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {isCT() && (
                  <select
                    value={selectedAthlete}
                    onChange={(e) => setSelectedAthlete(e.target.value)}
                    className="linear-input"
                    style={{ width: '160px', padding: '0 8px', fontSize: '11px', height: '28px', borderRadius: 'var(--radius)', background: 'var(--bg-card)', border: '1px solid var(--border)' }}
                  >
                    <option value="all">Todos los deportistas</option>
                    {ATHLETES_LIST.map(athlete => (
                      <option key={athlete.id} value={athlete.id}>
                        {athlete.name}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  onClick={() => setAddInjuryTrigger(prev => prev + 1)}
                  className="linear-button-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', fontSize: '11px', height: '28px', borderRadius: 'var(--radius)' }}
                >
                  <Plus size={12} />
                  Agregar Lesión
                </button>
              </div>
            )}

            {/* Widget config */}
            {activeTab === 'dashboard' && (
              <button onClick={() => setShowWidgetConfig(true)} className="btn-icon tooltip-rail" data-tooltip="Widgets">
                <Layout size={13} />
              </button>
            )}

            {activeTab === 'medical' && (
              <button onClick={() => setMedicalWidgetConfigTrigger(prev => prev + 1)} className="btn-icon tooltip-rail" data-tooltip="Widgets">
                <Layout size={13} />
              </button>
            )}

            {/* Notifications */}
            <div className="relative" ref={notificationsRef} style={{ marginLeft: '2px' }}>
              <button
                type="button"
                onClick={handleToggleNotifications}
                className="btn-icon"
                aria-label="Notificaciones"
                style={{ position: 'relative', color: notificationsOpen ? 'var(--text-primary)' : 'var(--text-muted)' }}
              >
                <Bell size={13} />
                {unreadCount > 0 && (
                  <span style={{ position: 'absolute', top: '4px', right: '4px', width: '6px', height: '6px', background: 'var(--danger)', borderRadius: '50%' }} />
                )}
              </button>

              {notificationsOpen && (
                <div className="animate-scaleIn" style={{ position: 'absolute', right: 0, top: 'calc(100% + 6px)', width: '280px', background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', boxShadow: '0 12px 32px rgba(0,0,0,0.5)', zIndex: 50 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>Notificaciones</span>
                    {unreadCount > 0 && (
                      <button type="button" onClick={markAllNotificationsAsRead} style={{ fontSize: '10px', color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer' }}>Marcar todo</button>
                    )}
                  </div>
                  <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: '20px', textAlign: 'center', fontSize: '12px', color: 'var(--text-faint)' }}>Sin notificaciones</div>
                    ) : notifications.map(n => (
                      <button key={n.id} type="button" onClick={() => handleNotificationClick(n.id)}
                        style={{ width: '100%', textAlign: 'left', padding: '8px 12px', display: 'flex', gap: '8px', background: 'none', border: 'none', cursor: 'pointer', borderBottom: '1px solid var(--border)', color: n.read ? 'var(--text-muted)' : 'var(--text-primary)' }}
                      >
                        <span style={{ width: '5px', height: '5px', borderRadius: '50%', marginTop: '4px', flexShrink: 0, background: n.read ? 'var(--text-faint)' : n.type === 'match' ? 'var(--accent)' : n.type === 'settings' ? '#8b5cf6' : 'var(--success)' }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '11px', fontWeight: 500 }}>{n.title}</div>
                          <div style={{ fontSize: '10px', color: 'var(--text-faint)', marginTop: '1px' }}>{n.message}</div>
                          <div style={{ fontSize: '10px', color: 'var(--text-faint)', marginTop: '3px' }}>{formatRelativeTimeFromISO(n.timestamp)}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '12px 16px', backgroundColor: activeTab === 'settings' ? '#000000' : 'transparent' }}>
          {activeTab === 'dashboard' && (
            <>
              <>
{/* Widgets Configurables */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 auto-rows-min" style={{ gap: '10px' }}>
                {getVisibleWidgets().map((widget) => {
                  // Determinar las columnas según el tamaño
                  let colSpan = '';
                  switch(widget.size) {
                    case 'small':
                      colSpan = 'md:col-span-1 lg:col-span-1'; // 1 columna
                      break;
                    case 'medium':
                      colSpan = 'md:col-span-2 lg:col-span-2'; // 2 columnas
                      break;
                    case 'large':
                      colSpan = 'md:col-span-2 lg:col-span-3'; // 3 columnas
                      break;
                    case 'full':
                      colSpan = 'md:col-span-2 lg:col-span-4'; // 4 columnas (ancho completo)
                      break;
                    default:
                      colSpan = 'md:col-span-2 lg:col-span-2';
                      break;
                  }

                  return (
                    <div
                      key={widget.id}
                      draggable
                      onDragStart={() => handleWidgetDragStart(widget)}
                      onDragOver={handleWidgetDragOver}
                      onDrop={() => handleWidgetDrop(widget)}
                      className={`cursor-move ${colSpan}`}
                    >
                    {/* Widget Personalizado */}
                    {widget.type === 'custom' && (
                      <CustomWidget widget={widget} />
                    )}

                    {/* Widget: Estadísticas */}
                    {widget.id === 'stats' && widget.type === 'default' && (
                      <div className="grid grid-cols-2 md:grid-cols-4" style={{ gap: '8px' }}>
                        {stats.map((stat, idx) => (
                          <div key={idx} className="linear-card" style={{ padding: '12px 14px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                              <stat.icon size={13} style={{ color: 'var(--text-faint)' }} />
                              <span style={{ fontSize: '10px', color: 'var(--success)', fontWeight: 500 }}>{stat.change}</span>
                            </div>
                            <div style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--text-primary)', lineHeight: 1, fontFamily: 'var(--font-serif)' }}>{stat.value}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-faint)', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Widget: Rendimiento */}
                    {widget.id === 'performance' && widget.type === 'default' && (
                      <div className="linear-card">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <GripVertical size={11} style={{ color: 'var(--text-faint)' }} />
                          <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>{isCT() ? 'Rendimiento del Equipo' : 'Mi Rendimiento'}</span>
                          </div>
                          <select className="linear-input" style={{ width: 'auto', padding: '2px 6px', fontSize: '10px' }}>
                            <option>Última semana</option>
                            <option>Último mes</option>
                            <option>Último año</option>
                          </select>
                        </div>
                        <ResponsiveContainer width="100%" height={260}>
                          <AreaChart data={performanceData.length > 0 ? performanceData : [{ date: 'Sin datos', posesion: 0, tiros: 0, goles: 0 }]}>
                            <defs>
                              <linearGradient id="colorRendimiento" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#5CF281" stopOpacity={0.25}/>
                                <stop offset="95%" stopColor="#5CF281" stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="colorFatiga" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#D2F542" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#D2F542" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" />
                            <XAxis dataKey="date" stroke="var(--text-muted)" tick={{ fontSize: 13 }} />
                            <YAxis stroke="var(--text-muted)" tick={{ fontSize: 13 }} width={32} />
                            <Tooltip contentStyle={{ background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: '5px', fontSize: '12px' }} />
                            <Legend wrapperStyle={{ fontSize: '11px' }} />
                            <Area type="monotone" dataKey="posesion" stroke="#5CF281" strokeWidth={1.5} fillOpacity={1} fill="url(#colorRendimiento)" />
                            <Area type="monotone" dataKey="tiros" stroke="#D2F542" strokeWidth={1.5} fillOpacity={1} fill="url(#colorFatiga)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    )}

                    {/* Widget: Radar */}
                    {widget.id === 'radar' && widget.type === 'default' && (
                      <div className="linear-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                          <GripVertical size={11} style={{ color: 'var(--text-faint)' }} />
                          <span style={{ fontSize: '15px', fontWeight: 600, fontFamily: 'var(--font-serif)' }}>Métricas de Rendimiento</span>
                        </div>
                        <ResponsiveContainer width="100%" height={260}>
                          <RadarChart data={radarData}>
                            <PolarGrid stroke="var(--border)" />
                            <PolarAngleAxis dataKey="metric" stroke="var(--text-muted)" tick={{ fontSize: 13 }} />
                            <PolarRadiusAxis stroke="var(--border)" tick={{ fontSize: 10 }} />
                            <Radar name="Actual" dataKey="value" stroke="#5CF281" fill="#5CF281" fillOpacity={0.3} strokeWidth={1.5} />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>
                    )}

                    {/* Widget: Zonas */}
                    {widget.id === 'zones' && widget.type === 'default' && (
                      <div className="linear-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                          <GripVertical size={11} style={{ color: 'var(--text-faint)' }} />
                          <span style={{ fontSize: '15px', fontWeight: 600, fontFamily: 'var(--font-serif)' }}>{isCT() ? 'Zonas del Campo' : 'Mi Actividad por Zona'}</span>
                        </div>
                        <ResponsiveContainer width="100%" height={260}>
                          <BarChart data={teamZones} layout="vertical">
                            <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" />
                            <XAxis type="number" stroke="var(--text-muted)" tick={{ fontSize: 13 }} />
                            <YAxis dataKey="zone" type="category" stroke="var(--text-muted)" width={85} tick={{ fontSize: 13 }} />
                            <Tooltip contentStyle={{ background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: '5px', fontSize: '12px' }} />
                            <Bar dataKey="tiempo" fill="#5CF281" radius={[0, 4, 4, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}

                    {/* Widget: Próximos Partidos */}
                    {widget.id === 'upcoming' && widget.type === 'default' && (
                      <div className="linear-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                          <GripVertical size={11} style={{ color: 'var(--text-faint)' }} />
                          <span style={{ fontSize: '15px', fontWeight: 600, fontFamily: 'var(--font-serif)' }}>{isCT() ? 'Próximos Partidos' : 'Mis Próximos Partidos'}</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          {displayedUpcomingMatches.length > 0 ? displayedUpcomingMatches.slice(0, 3).map(match => (
                            <div
                              key={match.id || `${match.opponent}-${match.date}-${match.time}`}
                              onClick={() => setActiveTab('calendar')}
                              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', cursor: 'pointer', transition: 'border-color 120ms ease' }}
                              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                            >
                              <div>
                                <div style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-primary)' }}>{match.opponent}</div>
                                <div style={{ fontSize: '14px', color: 'var(--text-muted)', display: 'flex', gap: '8px', marginTop: '2px' }}>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><Calendar size={9} />{match.date}</span>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><Clock size={9} />{match.time}</span>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><MapPin size={9} />{match.venue}</span>
                                </div>
                              </div>
                              <span className={`badge ${match.importance === 'Alta' ? 'badge-red' : match.importance === 'Media' ? 'badge-yellow' : 'badge-green'}`}>{match.importance}</span>
                            </div>
                          )) : (
                            <div style={{ padding: '20px 0', textAlign: 'center', fontSize: '12px', color: 'var(--text-faint)' }}>Sin partidos próximos</div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Widget: Partidos Recientes */}
                    {widget.id === 'recent' && widget.type === 'default' && (
                      <div className="linear-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                          <GripVertical size={11} style={{ color: 'var(--text-faint)' }} />
                          <span style={{ fontSize: '15px', fontWeight: 600, fontFamily: 'var(--font-serif)' }}>{isCT() ? 'Partidos Recientes' : 'Mis Partidos Recientes'}</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          {recentMatches.length > 0 ? recentMatches.map((match, idx) => (
                            <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', transition: 'border-color 120ms ease', cursor: 'pointer' }}
                              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-focus)'}
                              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{ width: '24px', height: '24px', background: 'var(--accent-muted)', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                  <Trophy size={11} style={{ color: 'var(--accent)' }} />
                                </div>
                                <div>
                                  <div style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-primary)' }}>{match.opponent}</div>
                                  <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>{match.date}</div>
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '16px' }}>
                                {[['Resultado', match.result], ['Posesión', match.possession], ['Tiros', match.shots]].map(([label, val]) => (
                                  <div key={label} style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '14px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
                                    <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>{val}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )) : (
                            <div style={{ padding: '20px 0', textAlign: 'center', fontSize: '12px', color: 'var(--text-faint)' }}>Sin partidos recientes</div>
                          )}
                        </div>
                      </div>
                    )}
                    </div>
                  );
                })}
              </div>
                </>
            </>
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              addEventRequest={calendarAddRequest}
              onAddEventHandled={() => setCalendarAddRequest(null)}
              viewEventRequest={calendarViewEvent}
              onViewEventHandled={() => setCalendarViewEvent(null)}
            />
          )}

          {activeTab === 'training' && (
            <TrainingSection 
              onCreateTraining={handleCreateTraining}
            />
          )}


          {activeTab === 'goals' && (
            <Objetivos addGoalTrigger={addGoalTrigger} />
          )}


          {activeTab === 'lineup' && isCT() && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Panel de Control y Lista de Jugadores */}
              <div className="lg:col-span-1 space-y-6">
                {/* Controles */}
                <div className="linear-card" style={{ padding: '20px' }}>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-4 flex items-center gap-2">
                    <Users className="text-[var(--accent)]" size={16} />
                    Gestión de Plantilla
                  </h3>
                  
                  {/* Selector de Deporte */}
                  <div className="mb-4">
                    <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">Deporte</label>
                    <select 
                      value={selectedSport}
                      onChange={(e) => {
                        setSelectedSport(e.target.value);
                        setPlayersOnField([]);
                        setSelectedFormation(Object.keys(formations[e.target.value] || {})[0] || '');
                      }}
                      className="w-full linear-input"
                    >
                      <option value="football">Fútbol</option>
                      <option value="basketball">Básquet</option>
                      <option value="handball">Handball</option>
                    </select>
                  </div>

                  {/* Selector de Formación */}
                  <div className="mb-4">
                    <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">Formación</label>
                    <select 
                      value={selectedFormation}
                      onChange={(e) => setSelectedFormation(e.target.value)}
                      className="w-full linear-input"
                    >
                      {formations[selectedSport] && Object.keys(formations[selectedSport]).map(formation => (
                        <option key={formation} value={formation}>{formation}</option>
                      ))}
                    </select>
                  </div>

                  <button 
                    onClick={() => applyFormation(selectedFormation)}
                    className="w-full linear-button-primary text-xs"
                  >
                    <Target size={14} />
                    Aplicar Formación
                  </button>

                  <button 
                    onClick={() => setPlayersOnField([])}
                    className="w-full mt-2 btn-ghost text-xs text-[var(--danger)] border-[var(--border)] hover:border-[var(--danger)] hover:bg-[var(--danger)]/10 flex items-center justify-center gap-2 transition-colors py-2"
                  >
                    <X size={14} />
                    Limpiar Campo
                  </button>
                </div>

                {/* Alertas de Jugadores */}
                <div className="linear-card" style={{ padding: '20px' }}>
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-4 flex items-center gap-2">
                    <AlertTriangle className="text-yellow-500" size={16} />
                    Alertas
                  </h4>
                  <div className="space-y-2">
                    {players.filter(p => p.status !== 'available').map(player => (
                      <div key={player.id} className={`p-3 rounded-lg border text-xs font-medium ${getPlayerStatusColor(player.status)}`}>
                        <div className="flex items-center justify-between">
                          <span>{player.name}</span>
                          <div className="flex items-center gap-1.5">
                            {getPlayerStatusIcon(player.status)}
                            <span className="text-[10px] font-bold uppercase tracking-wider">
                              {player.status === 'injured' ? 'Lesionado' : 'Sancionado'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {players.filter(p => p.status !== 'available').length === 0 && (
                      <p className="text-xs text-[var(--text-muted)] text-center py-4">
                        No hay alertas
                      </p>
                    )}
                  </div>
                </div>

                {/* Lista de Jugadores Disponibles */}
                <div className="linear-card" style={{ padding: '20px' }}>
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-4">Jugadores Disponibles</h4>
                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                    {players.filter(p => p.status === 'available' && !playersOnField.find(pf => pf.id === p.id)).map(player => (
                      <div 
                        key={player.id}
                        draggable
                        onDragStart={() => handleDragStart(player)}
                        className="p-3 bg-[var(--bg-overlay)] rounded-lg border border-[var(--border)] hover:border-[var(--accent)] cursor-move transition-all flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-[var(--accent-muted)] text-[var(--accent)] border border-[var(--border-focus)] rounded-full flex items-center justify-center text-xs font-bold font-mono">
                            {player.dorsal}
                          </div>
                          <div>
                            <p className="font-semibold text-xs text-[var(--text-primary)]">{player.name}</p>
                            <p className="text-[10px] text-[var(--text-muted)] mt-0.5">{player.position}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Campo de Juego */}
              <div className="lg:col-span-2">
                <div className="linear-card" style={{ padding: '20px' }}>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-4">
                    Campo de Juego - {selectedSport === 'football' ? 'Fútbol' : selectedSport === 'basketball' ? 'Básquet' : 'Handball'}
                  </h3>
                  
                  <div 
                    className={`relative w-full rounded-lg overflow-hidden border border-[var(--border)] ${
                      selectedSport === 'football' ? 'bg-gradient-to-b from-[#09150c] to-[#040905]' :
                      selectedSport === 'basketball' ? 'bg-gradient-to-b from-[#180f08] to-[#090503]' :
                      'bg-gradient-to-b from-[#080f1d] to-[#03060c]'
                    }`}
                    style={{ 
                      height: '600px',
                      backgroundImage: selectedSport === 'football' 
                        ? 'repeating-linear-gradient(0deg, transparent, transparent 35px, rgba(92,242,129,0.02) 35px, rgba(92,242,129,0.02) 70px)'
                        : 'none'
                    }}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    {/* Líneas del campo según deporte */}
                    {selectedSport === 'football' && (
                      <>
                        {/* Línea central */}
                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/10"></div>
                        {/* Círculo central */}
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 border border-white/10 rounded-full"></div>
                        {/* Área grande superior */}
                        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-64 h-32 border border-white/10 border-t-0"></div>
                        {/* Área chica superior */}
                        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-40 h-16 border border-white/10 border-t-0"></div>
                        {/* Área grande inferior */}
                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-64 h-32 border border-white/10 border-b-0"></div>
                        {/* Área chica inferior */}
                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-40 h-16 border border-white/10 border-b-0"></div>
                      </>
                    )}

                    {selectedSport === 'basketball' && (
                      <>
                        {/* Línea central */}
                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/10"></div>
                        {/* Círculo central */}
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-white/10 rounded-full"></div>
                        {/* Zona superior */}
                        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-48 h-40 border border-white/10 border-t-0"></div>
                        {/* Zona inferior */}
                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-48 h-40 border border-white/10 border-b-0"></div>
                      </>
                    )}

                    {selectedSport === 'handball' && (
                      <>
                        {/* Línea central */}
                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/10"></div>
                        {/* Área superior */}
                        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-72 h-24 border border-white/10 border-t-0 rounded-b-full"></div>
                        {/* Área inferior */}
                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-72 h-24 border border-white/10 border-b-0 rounded-t-full"></div>
                      </>
                    )}

                    {/* Jugadores en el campo */}
                    {playersOnField.map(player => (
                      <div
                        key={player.id}
                        draggable
                        onDragStart={() => handleDragStart(player)}
                        style={{
                          position: 'absolute',
                          left: `${player.x}%`,
                          top: `${player.y}%`,
                          transform: 'translate(-50%, -50%)',
                          cursor: 'move'
                        }}
                        className="group"
                      >
                        <div className="relative">
                          <div className="w-10 h-10 bg-[var(--accent)] text-[var(--bg-base)] rounded-full flex items-center justify-center font-bold border border-white/20 shadow-[0_0_12px_rgba(92,242,129,0.4)] hover:scale-115 transition-all">
                            {player.dorsal}
                          </div>
                          <button
                            onClick={() => removePlayerFromField(player.id)}
                            className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 bg-[var(--danger)] hover:bg-red-600 rounded-full flex items-center justify-center text-[#0b0d0b] opacity-0 group-hover:opacity-100 transition-opacity hidden group-hover:flex shadow-md"
                          >
                            <X size={10} />
                          </button>
                        </div>
                        <div className="mt-1 text-center flex flex-col items-center">
                          <p className="text-[10px] font-bold text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border)] px-1.5 py-0.5 rounded shadow-lg">
                            {player.name.split(',')[0]}
                          </p>
                          <p className="text-[9px] text-[var(--text-muted)] bg-[var(--bg-base)]/50 px-1 rounded mt-0.5">
                            {player.position}
                          </p>
                        </div>
                      </div>
                    ))}

                    {/* Mensaje cuando no hay jugadores */}
                    {playersOnField.length === 0 && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-[var(--text-muted)] bg-[var(--bg-base)]/40 backdrop-blur-sm p-6 rounded-lg border border-[var(--border)]">
                          <Users size={36} className="mx-auto mb-2 text-[var(--accent)]" />
                          <p className="text-sm font-semibold text-[var(--text-primary)]">Arrastra jugadores al campo</p>
                          <p className="text-xs text-[var(--text-muted)] mt-1">o aplica una formación predefinida</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Información de jugadores en campo */}
                  <div className="mt-4 flex items-center justify-between text-xs text-[var(--text-muted)] border-t border-[var(--border)] pt-4">
                    <span>Jugadores en campo: <strong className="text-[var(--text-primary)]">{playersOnField.length}</strong></span>
                    <span>Formación actual: <strong className="text-[var(--text-primary)]">{selectedFormation}</strong></span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'medical' && (
            <HistorialMedico
              selectedAthlete={selectedAthlete}
              setSelectedAthlete={setSelectedAthlete}
              addInjuryTrigger={addInjuryTrigger}
              medicalWidgetConfigTrigger={medicalWidgetConfigTrigger}
              athletes={ATHLETES_LIST}
            />
          )}


          {activeTab === 'clubes' && isCT() && (
            <GestionClubes createClubTrigger={createClubTrigger} />
          )}

          {activeTab === 'pasemap' && isCT() && (
            <div className="flex-1 overflow-hidden" style={{ height: '100%' }}>
              <MapaPases />
            </div>
          )}

          {activeTab === 'settings' && (
            <Configuracion />
          )}
        </main>

        {showNewMatchModal && (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
            <div className="bg-gray-900 border border-gray-800 rounded-xl w-full max-w-lg p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-white">Programar nuevo partido</h3>
                <button
                  type="button"
                  onClick={handleCloseNewMatchModal}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {newMatchError && (
                <div className="mb-4 bg-red-500/10 border border-red-500/40 text-red-300 text-sm rounded-lg px-3 py-2">
                  {newMatchError}
                </div>
              )}

              <form onSubmit={handleNewMatchSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Rival</label>
                  <input
                    type="text"
                    value={newMatchData.opponent}
                    onChange={handleNewMatchChange('opponent')}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                    placeholder="Ej: Temperley"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Fecha</label>
                    <input
                      type="date"
                      value={newMatchData.date}
                      onChange={handleNewMatchChange('date')}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Hora</label>
                    <input
                      type="time"
                      value={newMatchData.time}
                      onChange={handleNewMatchChange('time')}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">Lugar</label>
                  <input
                    type="text"
                    value={newMatchData.venue}
                    onChange={handleNewMatchChange('venue')}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                    placeholder="Ej: Estadio Francisco Urbano"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Tipo</label>
                    <select
                      value={newMatchData.competitionType}
                      onChange={handleNewMatchChange('competitionType')}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="Liga">Liga</option>
                      <option value="Copa">Copa</option>
                      <option value="Amistoso">Amistoso</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Importancia</label>
                    <select
                      value={newMatchData.importance}
                      onChange={handleNewMatchChange('importance')}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="Alta">Alta</option>
                      <option value="Media">Media</option>
                      <option value="Baja">Baja</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Duración (min)</label>
                    <input
                      type="number"
                      min="1"
                      value={newMatchData.duration}
                      onChange={handleNewMatchChange('duration')}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCloseNewMatchModal}
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-200 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition-colors"
                  >
                    Guardar y ver en calendario
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Panel lateral derecho - Configuración de Widgets */}
        {showWidgetConfig && (
          <>
            {/* Panel derecho */}
            <div
              style={{
                position: 'fixed',
                top: 0,
                right: 0,
                bottom: 0,
                width: '420px',
                maxWidth: '95vw',
                zIndex: 50,
                background: '#0f110f',
                borderLeft: '1px solid #1c221c',
                boxShadow: '-4px 0 32px rgba(0,0,0,0.7)',
                display: 'flex',
                flexDirection: 'column',
                animation: 'slideInRight 0.32s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              {/* Header del panel */}
              <div style={{
                padding: '0 16px',
                height: '40px',
                borderBottom: '1px solid #1c221c',
                background: '#0f110f',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Layout size={13} style={{ color: '#7a917a' }} />
                  <span style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '-0.02em', color: '#e6ede6', fontFamily: 'var(--font-sans)' }}>Personalizar Dashboard</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWidgetConfig(false)}
                  className="btn-icon"
                  style={{ color: '#7a917a' }}
                >
                  <X size={13} />
                </button>
              </div>

              {/* Subheader con descripción */}
              <div style={{ padding: '8px 16px 0', borderBottom: '1px solid #1c221c', background: '#141714', flexShrink: 0 }}>
                <p style={{ fontSize: '11px', color: '#7a917a', paddingBottom: '8px' }}>Activa o desactiva widgets • arrastra para reordenar</p>
              </div>

              {/* Contenido scrollable */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '10px 12px', background: '#0b0d0b' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                  {widgets.map((widget) => (
                    <div
                      key={widget.id}
                      draggable
                      onDragStart={() => handleWidgetDragStart(widget)}
                      onDragOver={handleWidgetDragOver}
                      onDrop={() => handleWidgetDrop(widget)}
                      style={{
                        background: widget.visible ? '#141714' : '#0f110f',
                        border: '1px solid ' + (widget.visible ? '#273027' : '#1c221c'),
                        borderRadius: '5px',
                        padding: '8px 10px',
                        cursor: 'grab',
                        transition: 'border-color 150ms ease',
                        opacity: widget.visible ? 1 : 0.55,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                          <GripVertical size={13} style={{ color: '#3e503e', flexShrink: 0 }} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <span style={{ fontSize: '12px', fontWeight: 500, color: '#e6ede6', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '120px' }}>{widget.name}</span>
                              {widget.type === 'custom' && (
                                <span style={{ fontSize: '9px', background: '#141714', color: '#7a917a', padding: '1px 5px', borderRadius: '3px', border: '1px solid #1c221c', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase' }}>Custom</span>
                              )}
                            </div>
                            <span style={{ fontSize: '10px', color: '#3e503e' }}>#{widget.order + 1} • {widgetSizes[widget.size]?.label || 'Med.'}</span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                          <select
                            value={widget.size}
                            onChange={(e) => changeWidgetSize(widget.id, e.target.value)}
                            style={{ background: '#0b0d0b', color: '#7a917a', padding: '3px 6px', borderRadius: '4px', border: '1px solid #1c221c', fontSize: '10px', outline: 'none', fontFamily: 'var(--font-sans)' }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {Object.entries(widgetSizes).map(([key, value]) => (
                              <option key={key} value={key}>{value.label}</option>
                            ))}
                          </select>
                          {widget.type === 'custom' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (window.confirm(`¿Eliminar el widget "${widget.name}"?`)) {
                                  deleteCustomWidget(widget.id);
                                }
                              }}
                              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', background: '#141714', border: '1px solid #1c221c', borderRadius: '4px', color: '#e5534b', cursor: 'pointer', transition: 'border-color 150ms' }}
                              onMouseEnter={e => e.currentTarget.style.borderColor = '#e5534b'}
                              onMouseLeave={e => e.currentTarget.style.borderColor = '#1c221c'}
                              title="Eliminar widget"
                            >
                              <Trash2 size={11} />
                            </button>
                          )}
                          <button
                            onClick={() => toggleWidgetVisibility(widget.id)}
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: '3px',
                              padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 500,
                              cursor: 'pointer', transition: 'all 150ms', border: '1px solid',
                              background: widget.visible ? '#141714' : '#0b0d0b',
                              color: widget.visible ? '#5CF281' : '#3e503e',
                              borderColor: widget.visible ? '#273027' : '#1c221c',
                              fontFamily: 'var(--font-sans)',
                            }}
                            onMouseEnter={e => { if (widget.visible) { e.currentTarget.style.color = '#7AF59A'; } else { e.currentTarget.style.color = '#7a917a'; } }}
                            onMouseLeave={e => { e.currentTarget.style.color = widget.visible ? '#5CF281' : '#3e503e'; }}
                          >
                            {widget.visible ? <><Eye size={11} /> Show</> : <><EyeOff size={11} /> Hide</>}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Botón crear widget */}
                <button
                  onClick={() => {
                    setShowWidgetConfig(false);
                    setShowNewWidgetModal(true);
                  }}
                  style={{
                    width: '100%', padding: '8px 12px', marginBottom: '12px',
                    background: '#141714',
                    borderRadius: '5px', border: '1px solid #273027', color: '#5CF281',
                    fontWeight: 500, fontSize: '12px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                    transition: 'border-color 150ms', fontFamily: 'var(--font-sans)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#5CF281'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#273027'}
                >
                  <Plus size={13} />
                  Nuevo widget personalizado
                </button>

                {/* Tip */}
                <div style={{ padding: '8px 10px', background: '#0f110f', border: '1px solid #1c221c', borderRadius: '5px' }}>
                  <p style={{ fontSize: '11px', color: '#3e503e', lineHeight: '1.6', margin: 0 }}>
                    Arrastra para reordenar. Los widgets ocultos pueden reactivarse en cualquier momento.
                  </p>
                </div>
              </div>

              {/* Footer fijo */}
              <div style={{
                padding: '10px 12px',
                borderTop: '1px solid #1c221c',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
                flexShrink: 0,
                background: '#0f110f',
              }}>
                <button
                  type="button"
                  onClick={resetWidgets}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 10px', background: '#141714', border: '1px solid #1c221c', borderRadius: '4px', color: '#7a917a', cursor: 'pointer', fontSize: '11px', fontWeight: 500, transition: 'border-color 150ms', fontFamily: 'var(--font-sans)' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#e5534b'; e.currentTarget.style.color = '#e5534b'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#1c221c'; e.currentTarget.style.color = '#7a917a'; }}
                >
                  <RefreshCw size={11} />
                  Restaurar
                </button>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setShowWidgetConfig(false)}
                    style={{ padding: '5px 12px', background: '#141714', border: '1px solid #1c221c', borderRadius: '4px', color: '#7a917a', cursor: 'pointer', fontSize: '11px', fontWeight: 500, transition: 'border-color 150ms', fontFamily: 'var(--font-sans)' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = '#273027'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = '#1c221c'}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={saveWidgetConfig}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 12px', background: '#5CF281', border: '1px solid #5CF281', borderRadius: '4px', color: '#0b0d0b', cursor: 'pointer', fontSize: '11px', fontWeight: 600, transition: 'background 150ms', fontFamily: 'var(--font-sans)' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#7AF59A'; e.currentTarget.style.borderColor = '#7AF59A'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#5CF281'; e.currentTarget.style.borderColor = '#5CF281'; }}
                  >
                    <Save size={11} />
                    Guardar
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Modal para Crear Widget Personalizado */}
        {showNewWidgetModal && (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
            <div className="bg-gray-900 border border-gray-800 rounded-xl w-full max-w-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                    <Plus className="text-purple-500" />
                    Crear Widget Personalizado
                  </h3>
                  <p className="text-sm text-gray-400 mt-1">Crea un gráfico personalizado cruzando datos de la app</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewWidgetModal(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                {/* Nombre del Widget */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Nombre del Widget <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={newWidgetConfig.name}
                    onChange={handleNewWidgetChange('name')}
                    placeholder="Ej: Análisis de Goles por Partido"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>

                {/* Fuente de Datos */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Fuente de Datos <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={newWidgetConfig.dataSource}
                    onChange={handleNewWidgetChange('dataSource')}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="">Selecciona una fuente...</option>
                    {Object.entries(dataSourcesConfig).map(([key, config]) => (
                      <option key={key} value={key}>{config.label}</option>
                    ))}
                  </select>
                </div>

                {/* Campos disponibles */}
                {newWidgetConfig.dataSource && (
                  <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                    <p className="text-sm text-gray-300 mb-2">
                      <strong>Campos disponibles:</strong>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {dataSourcesConfig[newWidgetConfig.dataSource]?.fields.map((field) => (
                        <span
                          key={field}
                          className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm"
                        >
                          {field}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Eje X */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Eje X (Categorías) <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={newWidgetConfig.xAxis}
                      onChange={handleNewWidgetChange('xAxis')}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                      disabled={!newWidgetConfig.dataSource}
                    >
                      <option value="">Selecciona campo X...</option>
                      {newWidgetConfig.dataSource && 
                        dataSourcesConfig[newWidgetConfig.dataSource]?.fields.map((field) => (
                          <option key={field} value={field}>{field}</option>
                        ))
                      }
                    </select>
                  </div>

                  {/* Eje Y */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Eje Y (Valores) <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={newWidgetConfig.yAxis}
                      onChange={handleNewWidgetChange('yAxis')}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                      disabled={!newWidgetConfig.dataSource}
                    >
                      <option value="">Selecciona campo Y...</option>
                      {newWidgetConfig.dataSource && 
                        dataSourcesConfig[newWidgetConfig.dataSource]?.fields.map((field) => (
                          <option key={field} value={field}>{field}</option>
                        ))
                      }
                    </select>
                  </div>
                </div>

                {/* Tipo de Gráfico */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Tipo de Gráfico <span className="text-red-400">*</span>
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {chartTypes.map((chart) => (
                      <button
                        key={chart.value}
                        type="button"
                        onClick={() => setNewWidgetConfig(prev => ({ ...prev, chartType: chart.value }))}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          newWidgetConfig.chartType === chart.value
                            ? 'border-purple-500 bg-purple-500/20'
                            : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                        }`}
                      >
                        <div className="text-3xl mb-1">{chart.icon}</div>
                        <div className="text-sm font-medium text-white">{chart.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Tamaño */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Tamaño del Widget
                    </label>
                    <select
                      value={newWidgetConfig.size}
                      onChange={handleNewWidgetChange('size')}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                    >
                      {Object.entries(widgetSizes).map(([key, value]) => (
                        <option key={key} value={key}>{value.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Color */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Color del Gráfico
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={newWidgetConfig.color}
                        onChange={handleNewWidgetChange('color')}
                        className="w-16 h-10 bg-gray-800 border border-gray-700 rounded-lg cursor-pointer"
                      />
                      <input
                        type="text"
                        value={newWidgetConfig.color}
                        onChange={handleNewWidgetChange('color')}
                        className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                        placeholder="#3b82f6"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-gray-800 mt-6">
                <button
                  type="button"
                  onClick={() => setShowNewWidgetModal(false)}
                  className="px-6 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={createCustomWidget}
                  className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-lg text-white font-semibold transition-all flex items-center gap-2"
                >
                  <Save size={16} />
                  Crear Widget
                </button>
              </div>

              <div className="mt-4 bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                <p className="text-sm text-purple-300">
                  <strong>💡 Tip:</strong> Los widgets personalizados te permiten crear visualizaciones únicas cruzando cualquier dato de la aplicación. Experimenta con diferentes combinaciones para obtener insights valiosos.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SportsDashboard;