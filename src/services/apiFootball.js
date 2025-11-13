const API_KEY = 'c247ad2dcefabaf09159a3b9819b9082';
const API_HOST = 'api-football-v1.p.rapidapi.com';
const BASE_URL = 'https://v3.football.api-sports.io';

// Delay entre requests para evitar rate limiting
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Función auxiliar para hacer peticiones a la API con manejo mejorado de errores
const fetchAPI = async (endpoint, retries = 3) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      // Delay antes de cada request (excepto el primero)
      if (attempt > 1) {
        await delay(1000 * attempt); // Delay incremental: 1s, 2s, 3s
      }

      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          'x-rapidapi-key': API_KEY,
          'x-rapidapi-host': API_HOST
        }
      });

      // Manejo de errores específicos
      if (response.status === 403) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Error 403: Acceso denegado. Verifica que tu API key sea válida y tenga los permisos necesarios. ${errorData.message || ''}`);
      }

      if (response.status === 429) {
        if (attempt < retries) {
          console.warn(`Rate limit alcanzado (429). Reintentando en ${attempt * 2} segundos...`);
          await delay(2000 * attempt); // Delay más largo para rate limit
          continue;
        }
        throw new Error('Error 429: Demasiadas solicitudes. Por favor espera unos minutos antes de intentar nuevamente.');
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error en la API: ${response.status} - ${errorText || response.statusText}`);
      }

      const data = await response.json();
      
      // Verificar si la respuesta tiene errores
      if (data.errors && data.errors.length > 0) {
        throw new Error(`Error de la API: ${data.errors.map(e => e.message).join(', ')}`);
      }

      return data;
    } catch (error) {
      if (attempt === retries) {
        console.error('Error al obtener datos de la API:', error);
        throw error;
      }
      // Continuar con el siguiente intento
    }
  }
};

// Obtener ligas disponibles
export const getLeagues = async (country = 'Argentina') => {
  return await fetchAPI(`/leagues?country=${country}`);
};

// Obtener tabla de posiciones (standings)
export const getStandings = async (leagueId, season = 2024) => {
  return await fetchAPI(`/standings?league=${leagueId}&season=${season}`);
};

// Obtener partidos (fixtures)
export const getFixtures = async (leagueId, season = 2024, next = 10) => {
  return await fetchAPI(`/fixtures?league=${leagueId}&season=${season}&next=${next}`);
};

// Obtener partidos pasados
export const getPastFixtures = async (leagueId, season = 2024, last = 10) => {
  return await fetchAPI(`/fixtures?league=${leagueId}&season=${season}&last=${last}`);
};

// Obtener estadísticas de un partido
export const getFixtureStats = async (fixtureId) => {
  return await fetchAPI(`/fixtures/statistics?fixture=${fixtureId}`);
};

// Obtener información de un equipo
export const getTeam = async (teamId) => {
  return await fetchAPI(`/teams?id=${teamId}`);
};

// Obtener estadísticas de un equipo en una liga
export const getTeamStatistics = async (teamId, leagueId, season = 2024) => {
  return await fetchAPI(`/teams/statistics?team=${teamId}&league=${leagueId}&season=${season}`);
};

// Obtener equipos de una liga
export const getTeams = async (leagueId, season = 2024) => {
  return await fetchAPI(`/teams?league=${leagueId}&season=${season}`);
};

// Obtener jugadores de un equipo
export const getTeamPlayers = async (teamId, season = 2024) => {
  return await fetchAPI(`/players/squads?team=${teamId}`);
};

// Obtener información de un jugador
export const getPlayer = async (playerId, season = 2024) => {
  return await fetchAPI(`/players?id=${playerId}&season=${season}`);
};

// Obtener top scorers de una liga
export const getTopScorers = async (leagueId, season = 2024) => {
  return await fetchAPI(`/players/topscorers?league=${leagueId}&season=${season}`);
};

// Obtener top assists de una liga
export const getTopAssists = async (leagueId, season = 2024) => {
  return await fetchAPI(`/players/topassists?league=${leagueId}&season=${season}`);
};

// Obtener partidos en vivo
export const getLiveMatches = async () => {
  return await fetchAPI('/fixtures?live=all');
};

// Obtener partidos de hoy
export const getTodayMatches = async (date = new Date().toISOString().split('T')[0]) => {
  return await fetchAPI(`/fixtures?date=${date}`);
};

// Obtener todas las temporadas disponibles
export const getSeasons = async () => {
  return await fetchAPI('/leagues/seasons');
};

// Buscar ligas por país
export const searchLeaguesByCountry = async (country = 'Argentina') => {
  return await fetchAPI(`/leagues?country=${country}`);
};

// Buscar equipos por nombre
export const searchTeams = async (search = 'Morón') => {
  return await fetchAPI(`/teams?search=${search}`);
};

// Obtener equipos de una liga específica
export const getTeamsByLeague = async (leagueId, season = 2025) => {
  await delay(500); // Delay antes de la request
  return await fetchAPI(`/teams?league=${leagueId}&season=${season}`);
};

// Buscar liga por nombre y país
export const findLeagueByName = async (leagueName, country = 'Argentina') => {
  const leagues = await searchLeaguesByCountry(country);
  if (leagues.response && leagues.response.length > 0) {
    const found = leagues.response.find(league => 
      league.league.name.toLowerCase().includes(leagueName.toLowerCase()) ||
      league.league.name.toLowerCase().includes('primera') ||
      league.league.name.toLowerCase().includes('nacional')
    );
    return found ? found.league : null;
  }
  return null;
};

// Buscar equipo por nombre
export const findTeamByName = async (teamName, leagueId = null, season = 2025) => {
  if (leagueId) {
    // Buscar en una liga específica
    const teams = await getTeamsByLeague(leagueId, season);
    if (teams.response && teams.response.length > 0) {
      const found = teams.response.find(team => 
        team.team.name.toLowerCase().includes(teamName.toLowerCase())
      );
      return found ? found.team : null;
    }
  } else {
    // Búsqueda general
    const teams = await searchTeams(teamName);
    if (teams.response && teams.response.length > 0) {
      const found = teams.response.find(team => 
        team.team.name.toLowerCase().includes(teamName.toLowerCase())
      );
      return found ? found.team : null;
    }
  }
  return null;
};

