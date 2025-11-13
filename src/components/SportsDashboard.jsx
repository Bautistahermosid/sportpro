import React, { useState, useEffect, useRef } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Area, AreaChart } from 'recharts';
import { Activity, Calendar, TrendingUp, Heart, Zap, Target, Users, Stethoscope, Bell, Settings, Menu, X, Plus, MapPin, Clock, Flame, Trophy, LogOut, User, Loader2, AlertCircle, RefreshCw, Wifi, WifiOff, AlertTriangle, Shield, Clipboard, Video, ChevronDown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCalendarEvents } from '../contexts/CalendarEventsContext';
import CalendarView from './CalendarView';
import TrainingSection from './entrenamiento';
import Biometria from './Biometria';
import Objetivos from './Objetivos';
import Social from './Social';
import HistorialMedico from './HistorialMedico';
import VideoAnalisis from './VideoAnalisis';
import Configuracion from './Configuracion';
import { getStandings, getFixtures, getPastFixtures, findLeagueByName, findTeamByName, searchLeaguesByCountry, getTeamsByLeague } from '../services/apiFootball';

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

const SportsDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const { user, selectedTeam, selectTeam, logout, isCT, isDeportista, hasAccessToLocation } = useAuth();
  const { calendarEvents, addEvent } = useCalendarEvents();
  const [teamSelectorOpen, setTeamSelectorOpen] = useState(false);
  
  // Estados para datos de la API
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [useAPIData, setUseAPIData] = useState(false); // Controla si se usan datos de API o manuales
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

  // Inicializar con datos manuales
  useEffect(() => {
    if (!useAPIData && !teamInfo) {
      setTeamInfo(defaultManualData.teamInfo);
      setPerformanceData(defaultManualData.performanceData);
      setUpcomingMatches(defaultManualData.upcomingMatches);
      setRecentMatches(defaultManualData.recentMatches);
    }
  }, []);

  // Cargar datos de la API (solo cuando useAPIData es true)
  const loadDataFromAPI = async () => {
    try {
      setLoading(true);
      setError(null);
      setUseAPIData(true);

      // Usar IDs específicos de Primera Nacional (129) y Morón (6979)
      const currentLeagueId = LEAGUE_ID;
      const currentTeamId = TEAM_ID;
      
      console.log(`Cargando datos de ${TEAM_NAME} en Primera Nacional (Liga ID: ${currentLeagueId}, Equipo ID: ${currentTeamId})`);

      // Obtener tabla de posiciones
      const standingsResponse = await getStandings(currentLeagueId, SEASON);
        if (standingsResponse.response && standingsResponse.response.length > 0) {
          const leagueStandings = standingsResponse.response[0].league.standings[0];
          setStandings(leagueStandings);
          
          // Buscar el equipo en la tabla
          const teamStanding = leagueStandings.find(team => team.team.id === currentTeamId);
          if (teamStanding) {
            setTeamInfo({
              name: teamStanding.team.name,
              season: `${SEASON}-${SEASON + 1}`,
              league: 'Primera Nacional',
              position: teamStanding.rank,
              points: teamStanding.points,
              matchesPlayed: teamStanding.all.played,
              wins: teamStanding.all.win,
              draws: teamStanding.all.draw,
              losses: teamStanding.all.lose,
              goalsFor: teamStanding.all.goals.for,
              goalsAgainst: teamStanding.all.goals.against,
              goalDifference: teamStanding.goalsDiff
            });
          }
        }

        // Paso 4: Obtener próximos partidos
        const fixturesResponse = await getFixtures(currentLeagueId, SEASON, 10);
        if (fixturesResponse.response) {
          const matches = fixturesResponse.response
            .filter(fixture => fixture.teams.home.id === currentTeamId || fixture.teams.away.id === currentTeamId)
            .slice(0, 5)
            .map(fixture => {
              const isHome = fixture.teams.home.id === currentTeamId;
              const opponent = isHome ? fixture.teams.away : fixture.teams.home;
              const date = new Date(fixture.fixture.date);
              
              return {
                id: fixture.fixture.id,
                type: 'Liga',
                opponent: opponent.name,
                date: date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
                time: date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
                venue: isHome ? fixture.fixture.venue.name : 'Visitante',
                importance: 'Media'
              };
            });
          setUpcomingMatches(matches);
        }

        // Paso 5: Obtener partidos recientes
        const pastFixturesResponse = await getPastFixtures(currentLeagueId, SEASON, 10);
        if (pastFixturesResponse.response) {
          const matches = pastFixturesResponse.response
            .filter(fixture => fixture.teams.home.id === currentTeamId || fixture.teams.away.id === currentTeamId)
            .slice(0, 5)
            .map(fixture => {
              const isHome = fixture.teams.home.id === currentTeamId;
              const opponent = isHome ? fixture.teams.away : fixture.teams.home;
              const homeScore = fixture.goals.home;
              const awayScore = fixture.goals.away;
              const result = isHome ? `${homeScore}-${awayScore}` : `${awayScore}-${homeScore}`;
              const date = new Date(fixture.fixture.date);
              const daysAgo = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
              
              return {
                opponent: opponent.name,
                result: result,
                date: daysAgo === 0 ? 'Hoy' : daysAgo === 1 ? 'Hace 1 día' : `Hace ${daysAgo} días`,
                possession: 'N/A',
                shots: fixture.statistics?.[0]?.statistics?.find(s => s.type === 'Shots on Goal')?.value || 'N/A'
              };
            });
          setRecentMatches(matches);
          
          // Generar datos de rendimiento basados en partidos recientes
          const performance = matches.slice().reverse().map((match, idx) => ({
            date: new Date(pastFixturesResponse.response
              .filter(f => f.teams.home.id === currentTeamId || f.teams.away.id === currentTeamId)[idx]?.fixture.date)
              .toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
            posesion: Math.floor(Math.random() * 20) + 50,
            tiros: typeof match.shots === 'number' ? match.shots : Math.floor(Math.random() * 10) + 8,
            goles: parseInt(match.result.split('-')[0])
          }));
          setPerformanceData(performance);
        }

      } catch (err) {
        console.error('Error al cargar datos:', err);
        const errorMessage = err.message || 'Error desconocido';
        if (errorMessage.includes('403')) {
          setError('Error 403: La API key puede ser inválida o no tener los permisos necesarios. Verifica tu suscripción en RapidAPI.');
        } else if (errorMessage.includes('429')) {
          setError('Error 429: Demasiadas solicitudes. Por favor espera unos minutos antes de intentar nuevamente.');
        } else {
          setError(`Error al cargar datos: ${errorMessage}`);
        }
        // Datos por defecto en caso de error
        setTeamInfo({
          name: isCT() ? `${TEAM_NAME}` : `${user?.username || 'Deportista'}`,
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
        });
      } finally {
        setLoading(false);
      }
    };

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
      className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-all ${
        active ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-800'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-0'} bg-gray-900 transition-all duration-300 overflow-hidden border-r border-gray-800`}>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <Activity className="text-blue-500" size={32} />
            <h1 className="text-xl font-bold">SportsPro</h1>
          </div>
          
          <nav className="space-y-2">
            <NavItem icon={TrendingUp} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
            <NavItem icon={Calendar} label="Calendario" active={activeTab === 'calendar'} onClick={() => setActiveTab('calendar')} />
            <NavItem icon={Activity} label="Entrenamientos" active={activeTab === 'training'} onClick={() => setActiveTab('training')} />
            <NavItem icon={Heart} label="Biometría" active={activeTab === 'bio'} onClick={() => setActiveTab('bio')} />
            <NavItem icon={Target} label="Objetivos" active={activeTab === 'goals'} onClick={() => setActiveTab('goals')} />
            {isCT() && (
              <>
                <NavItem icon={Users} label="Social" active={activeTab === 'social'} onClick={() => setActiveTab('social')} />
                <NavItem icon={Clipboard} label="Alineación" active={activeTab === 'lineup'} onClick={() => setActiveTab('lineup')} />
                <NavItem icon={Video} label="Video Análisis" active={activeTab === 'video'} onClick={() => setActiveTab('video')} />
              </>
            )}
            <NavItem icon={Stethoscope} label="Historial Médico" active={activeTab === 'medical'} onClick={() => setActiveTab('medical')} />
            <NavItem icon={Settings} label="Configuración" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-400 hover:text-white">
                {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
              <div className="flex items-center gap-4">
                <div>
                  <h2 className="text-2xl font-bold">{currentTeamInfo.name}</h2>
                  <p className="text-sm text-gray-400">{currentTeamInfo.season} • {currentTeamInfo.league} • Posición #{currentTeamInfo.position}</p>
                </div>
                {/* Selector de Equipos - Solo para CTs con múltiples equipos */}
                {isCT() && user?.teams && user.teams.length > 1 && (
                  <div className="relative team-selector-container">
                    <button
                      onClick={() => setTeamSelectorOpen(!teamSelectorOpen)}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg border border-gray-700 transition-colors"
                    >
                      <Users size={18} />
                      <span className="text-sm font-medium">{selectedTeam?.name || 'Seleccionar equipo'}</span>
                      <ChevronDown size={16} className={teamSelectorOpen ? 'transform rotate-180' : ''} />
                    </button>
                    {teamSelectorOpen && (
                      <div className="absolute top-full left-0 mt-2 w-64 bg-gray-900 border border-gray-800 rounded-lg shadow-xl z-50">
                        <div className="p-2">
                          <div className="text-xs text-gray-400 px-3 py-2 mb-1">Seleccionar equipo</div>
                          {user.teams.map((team) => (
                            <button
                              key={team.id}
                              onClick={() => {
                                selectTeam(team);
                                setTeamSelectorOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                                selectedTeam?.id === team.id
                                  ? 'bg-blue-600 text-white'
                                  : 'text-gray-300 hover:bg-gray-800'
                              }`}
                            >
                              <div className="font-medium">{team.name}</div>
                              {team.location && (
                                <div className="text-xs opacity-75">{team.location}</div>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Botón para cargar datos de la API */}
              <button
                onClick={loadDataFromAPI}
                disabled={loading}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                  useAPIData 
                    ? 'bg-green-600 hover:bg-green-700 text-white' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                title={useAPIData ? 'Datos cargados de la API' : 'Cargar datos de la API'}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Cargando...
                  </>
                ) : useAPIData ? (
                  <>
                    <Wifi size={20} />
                    Conectado
                  </>
                ) : (
                  <>
                    <WifiOff size={20} />
                    Conectar API
                  </>
                )}
              </button>
              {isCT() && (
                <button
                  type="button"
                  onClick={handleOpenNewMatchModal}
                  className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <Plus size={20} />
                  Nuevo Partido
                </button>
              )}
              <div className="relative" ref={notificationsRef}>
                <button
                  type="button"
                  onClick={handleToggleNotifications}
                  className={`relative p-2 rounded-lg transition-colors ${notificationsOpen ? 'text-white bg-gray-800' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
                  aria-label="Abrir notificaciones"
                >
                  <Bell size={24} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-[5px] bg-red-500 text-white text-[11px] font-semibold rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-3 w-80 bg-gray-900 border border-gray-800 rounded-xl shadow-2xl z-50">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
                      <div>
                        <p className="text-sm font-semibold text-white">Notificaciones</p>
                        <p className="text-xs text-gray-400">
                          {notifications.length === 0
                            ? 'Sin novedades'
                            : unreadCount === 0
                              ? 'Estás al día'
                              : `${unreadCount} pendientes`}
                        </p>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsAsRead}
                          className="text-xs text-blue-400 hover:text-blue-300 font-medium"
                        >
                          Marcar todas
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-10 text-center text-sm text-gray-400">
                          No tienes notificaciones por ahora.
                        </div>
                      ) : (
                        notifications.map(notification => (
                          <button
                            key={notification.id}
                            type="button"
                            onClick={() => handleNotificationClick(notification.id)}
                            className={`w-full text-left px-4 py-3 flex gap-3 transition-colors ${
                              notification.read ? 'bg-gray-900 hover:bg-gray-800 text-gray-300' : 'bg-gray-900 hover:bg-gray-800 text-white'
                            }`}
                          >
                            <span
                              className={`mt-1 h-2 w-2 rounded-full ${
                                notification.read
                                  ? 'bg-gray-600'
                                  : notification.type === 'match'
                                    ? 'bg-blue-500'
                                    : notification.type === 'settings'
                                      ? 'bg-purple-500'
                                      : 'bg-green-500'
                              }`}
                            />
                            <div className="flex-1">
                              <p className="text-sm font-semibold leading-tight">{notification.title}</p>
                              <p className="text-xs text-gray-400 leading-snug mt-1">{notification.message}</p>
                              <p className="text-[11px] text-gray-500 mt-2">{formatRelativeTimeFromISO(notification.timestamp)}</p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-white">{user?.username}</p>
                  <p className="text-xs text-gray-400">{isCT() ? 'Entrenador' : 'Deportista'}</p>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <User size={20} className="text-white" />
                </div>
                <button 
                  onClick={logout}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                  title="Cerrar Sesión"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === 'dashboard' && (
            <>
              {error && (
                <div className="mb-6 bg-red-500/10 border border-red-500/50 rounded-lg p-4 flex items-center gap-3">
                  <AlertCircle className="text-red-400" size={20} />
                  <p className="text-red-400">{error}</p>
                </div>
              )}
              
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-center">
                    <Loader2 className="animate-spin text-blue-500 mx-auto mb-4" size={48} />
                    <p className="text-gray-400">Cargando datos de la API...</p>
                  </div>
                </div>
              ) : (
                <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {stats.map((stat, idx) => (
              <div key={idx} className="bg-gray-900 rounded-xl p-6 border border-gray-800 hover:border-gray-700 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <div className={`${stat.color} p-3 rounded-lg`}>
                    <stat.icon size={24} className="text-white" />
                  </div>
                  <span className="text-green-400 text-sm font-semibold">{stat.change}</span>
                </div>
                <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
                <p className="text-3xl font-bold">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Performance Chart */}
            <div className="lg:col-span-2 bg-gray-900 rounded-xl p-6 border border-gray-800">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">{isCT() ? 'Rendimiento del Equipo' : 'Mi Rendimiento'}</h3>
                <select className="bg-gray-800 text-white px-3 py-1 rounded-lg border border-gray-700">
                  <option>Última semana</option>
                  <option>Último mes</option>
                  <option>Último año</option>
                </select>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={performanceData.length > 0 ? performanceData : [
                  { date: 'Sin datos', posesion: 0, tiros: 0, goles: 0 }
                ]}>
                  <defs>
                    <linearGradient id="colorRendimiento" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorFatiga" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="date" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }} />
                  <Legend />
                  <Area type="monotone" dataKey="posesion" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRendimiento)" />
                  <Area type="monotone" dataKey="tiros" stroke="#ef4444" fillOpacity={1} fill="url(#colorFatiga)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Radar Chart */}
            <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
              <h3 className="text-xl font-bold mb-6">Métricas de Rendimiento</h3>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#374151" />
                  <PolarAngleAxis dataKey="metric" stroke="#9ca3af" />
                  <PolarRadiusAxis stroke="#9ca3af" />
                  <Radar name="Actual" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.5} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Training Zones */}
            <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
              <h3 className="text-xl font-bold mb-6">{isCT() ? 'Zonas del Campo' : 'Mi Actividad por Zona'}</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={teamZones} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis type="number" stroke="#9ca3af" />
                  <YAxis dataKey="zone" type="category" stroke="#9ca3af" width={80} />
                  <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }} />
                  <Bar dataKey="tiempo" fill="#3b82f6" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Upcoming Trainings */}
            <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
              <h3 className="text-xl font-bold mb-6">{isCT() ? 'Próximos Partidos' : 'Mis Próximos Partidos'}</h3>
              <div className="space-y-4">
                {displayedUpcomingMatches.length > 0 ? displayedUpcomingMatches.map(match => (
                  <div
                    key={match.id || `${match.opponent}-${match.date}-${match.time}`}
                    onClick={() => setActiveTab('calendar')}
                    className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-blue-500 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-lg">{match.opponent}</h4>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        match.importance === 'Alta' ? 'bg-red-500/20 text-red-400' :
                        match.importance === 'Media' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-green-500/20 text-green-400'
                      }`}>
                        {match.importance}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <span className="flex items-center gap-1">
                        <Calendar size={16} />
                        {match.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={16} />
                        {match.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={16} />
                        {match.venue}
                      </span>
                      <span className="px-2 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs">
                        {match.type || 'Calendario'}
                      </span>
                      {match.source === 'calendar' && (
                        <span className="px-2 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs">
                          Desde Calendario
                        </span>
                      )}
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8 text-gray-400">
                    <p>No hay partidos próximos disponibles</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Matches */}
          <div className="mt-6 bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h3 className="text-xl font-bold mb-6">{isCT() ? 'Partidos Recientes' : 'Mis Partidos Recientes'}</h3>
            <div className="space-y-4">
              {recentMatches.length > 0 ? recentMatches.map((match, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700 hover:border-blue-500 transition-colors cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                      <Trophy size={24} />
                    </div>
                    <div>
                      <h4 className="font-semibold">{match.opponent}</h4>
                      <p className="text-sm text-gray-400">{match.date}</p>
                    </div>
                  </div>
                  <div className="flex gap-6 text-sm">
                    <div>
                      <p className="text-gray-400">Resultado</p>
                      <p className="font-semibold">{match.result}</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Posesión</p>
                      <p className="font-semibold">{match.possession}</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Tiros</p>
                      <p className="font-semibold">{match.shots}</p>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-gray-400">
                  <p>No hay partidos recientes disponibles</p>
                </div>
              )}
            </div>
          </div>
                </>
              )}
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

          {activeTab === 'bio' && (
            <Biometria />
          )}

          {activeTab === 'goals' && (
            <Objetivos />
          )}

          {activeTab === 'social' && isCT() && (
            <Social />
          )}

          {activeTab === 'lineup' && isCT() && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Panel de Control y Lista de Jugadores */}
              <div className="lg:col-span-1 space-y-6">
                {/* Controles */}
                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Users className="text-blue-500" />
                    Gestión de Plantilla
                  </h3>
                  
                  {/* Selector de Deporte */}
                  <div className="mb-4">
                    <label className="text-sm text-gray-400 mb-2 block">Deporte</label>
                    <select 
                      value={selectedSport}
                      onChange={(e) => {
                        setSelectedSport(e.target.value);
                        setPlayersOnField([]);
                        setSelectedFormation(Object.keys(formations[e.target.value] || {})[0] || '');
                      }}
                      className="w-full bg-gray-800 text-white px-3 py-2 rounded-lg border border-gray-700 focus:border-blue-500 focus:outline-none"
                    >
                      <option value="football">Fútbol</option>
                      <option value="basketball">Básquet</option>
                      <option value="handball">Handball</option>
                    </select>
                  </div>

                  {/* Selector de Formación */}
                  <div className="mb-4">
                    <label className="text-sm text-gray-400 mb-2 block">Formación</label>
                    <select 
                      value={selectedFormation}
                      onChange={(e) => setSelectedFormation(e.target.value)}
                      className="w-full bg-gray-800 text-white px-3 py-2 rounded-lg border border-gray-700 focus:border-blue-500 focus:outline-none"
                    >
                      {formations[selectedSport] && Object.keys(formations[selectedSport]).map(formation => (
                        <option key={formation} value={formation}>{formation}</option>
                      ))}
                    </select>
                  </div>

                  <button 
                    onClick={() => applyFormation(selectedFormation)}
                    className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    <Target size={20} />
                    Aplicar Formación
                  </button>

                  <button 
                    onClick={() => setPlayersOnField([])}
                    className="w-full mt-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    <X size={20} />
                    Limpiar Campo
                  </button>
                </div>

                {/* Alertas de Jugadores */}
                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h4 className="font-bold mb-4 flex items-center gap-2">
                    <AlertTriangle className="text-yellow-500" />
                    Alertas
                  </h4>
                  <div className="space-y-2">
                    {players.filter(p => p.status !== 'available').map(player => (
                      <div key={player.id} className={`p-3 rounded-lg border ${getPlayerStatusColor(player.status)}`}>
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">{player.name}</span>
                          <div className="flex items-center gap-1">
                            {getPlayerStatusIcon(player.status)}
                            <span className="text-xs">
                              {player.status === 'injured' ? 'Lesionado' : 'Sancionado'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {players.filter(p => p.status !== 'available').length === 0 && (
                      <p className="text-sm text-gray-400 text-center py-4">
                        No hay alertas
                      </p>
                    )}
                  </div>
                </div>

                {/* Lista de Jugadores Disponibles */}
                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h4 className="font-bold mb-4">Jugadores Disponibles</h4>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {players.filter(p => p.status === 'available' && !playersOnField.find(pf => pf.id === p.id)).map(player => (
                      <div 
                        key={player.id}
                        draggable
                        onDragStart={() => handleDragStart(player)}
                        className="p-3 bg-gray-800 rounded-lg border border-gray-700 hover:border-blue-500 cursor-move transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
                              {player.dorsal}
                            </div>
                            <div>
                              <p className="font-medium text-sm">{player.name}</p>
                              <p className="text-xs text-gray-400">{player.position}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Campo de Juego */}
              <div className="lg:col-span-2">
                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-4">Campo de Juego - {selectedSport === 'football' ? 'Fútbol' : selectedSport === 'basketball' ? 'Básquet' : 'Handball'}</h3>
                  
                  <div 
                    className={`relative w-full rounded-lg overflow-hidden ${
                      selectedSport === 'football' ? 'bg-gradient-to-b from-green-700 to-green-800' :
                      selectedSport === 'basketball' ? 'bg-gradient-to-b from-orange-900 to-orange-950' :
                      'bg-gradient-to-b from-blue-900 to-blue-950'
                    }`}
                    style={{ 
                      height: '600px',
                      backgroundImage: selectedSport === 'football' 
                        ? 'repeating-linear-gradient(0deg, transparent, transparent 35px, rgba(255,255,255,0.03) 35px, rgba(255,255,255,0.03) 70px)'
                        : 'none'
                    }}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    {/* Líneas del campo según deporte */}
                    {selectedSport === 'football' && (
                      <>
                        {/* Línea central */}
                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/30"></div>
                        {/* Círculo central */}
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 border-2 border-white/30 rounded-full"></div>
                        {/* Área grande superior */}
                        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-64 h-32 border-2 border-white/30 border-t-0"></div>
                        {/* Área chica superior */}
                        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-40 h-16 border-2 border-white/30 border-t-0"></div>
                        {/* Área grande inferior */}
                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-64 h-32 border-2 border-white/30 border-b-0"></div>
                        {/* Área chica inferior */}
                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-40 h-16 border-2 border-white/30 border-b-0"></div>
                      </>
                    )}

                    {selectedSport === 'basketball' && (
                      <>
                        {/* Línea central */}
                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/40"></div>
                        {/* Círculo central */}
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 border-2 border-white/40 rounded-full"></div>
                        {/* Zona superior */}
                        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-48 h-40 border-2 border-white/40 border-t-0"></div>
                        {/* Zona inferior */}
                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-48 h-40 border-2 border-white/40 border-b-0"></div>
                      </>
                    )}

                    {selectedSport === 'handball' && (
                      <>
                        {/* Línea central */}
                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/40"></div>
                        {/* Área superior */}
                        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-72 h-24 border-2 border-white/40 border-t-0 rounded-b-full"></div>
                        {/* Área inferior */}
                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-72 h-24 border-2 border-white/40 border-b-0 rounded-t-full"></div>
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
                          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold border-4 border-white shadow-lg hover:scale-110 transition-transform">
                            {player.dorsal}
                          </div>
                          <button
                            onClick={() => removePlayerFromField(player.id)}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hidden group-hover:flex"
                          >
                            <X size={14} />
                          </button>
                        </div>
                        <div className="mt-1 text-center">
                          <p className="text-xs font-bold text-white bg-black/50 px-2 py-1 rounded">
                            {player.name.split(',')[0]}
                          </p>
                          <p className="text-xs text-white/80 bg-black/30 px-1 rounded">
                            {player.position}
                          </p>
                        </div>
                      </div>
                    ))}

                    {/* Mensaje cuando no hay jugadores */}
                    {playersOnField.length === 0 && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white/50">
                          <Users size={48} className="mx-auto mb-2" />
                          <p className="text-lg font-medium">Arrastra jugadores al campo</p>
                          <p className="text-sm">o aplica una formación predefinida</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Información de jugadores en campo */}
                  <div className="mt-4 flex items-center justify-between text-sm text-gray-400">
                    <span>Jugadores en campo: {playersOnField.length}</span>
                    <span>Formación actual: {selectedFormation}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'medical' && (
            <HistorialMedico />
          )}

          {activeTab === 'video' && isCT() && (
            <VideoAnalisis />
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
      </div>
    </div>
  );
};

export default SportsDashboard;