const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

class DashboardService {
  async getTeamStats(teamId) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/matches/team/${teamId}/stats`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Error al obtener estadísticas del equipo');
      return await response.json();
    } catch (error) {
      console.error('Error en getTeamStats:', error);
      throw error;
    }
  }

  async getPerformanceData(teamId) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/matches/team/${teamId}/performance`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Error al obtener rendimiento del equipo');
      return await response.json();
    } catch (error) {
      console.error('Error en getPerformanceData:', error);
      throw error;
    }
  }

  async getUpcomingMatches(teamId) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/matches/team/${teamId}/upcoming`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Error al obtener próximos partidos');
      return await response.json();
    } catch (error) {
      console.error('Error en getUpcomingMatches:', error);
      throw error;
    }
  }

  async getRecentMatches(teamId) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/matches/team/${teamId}/recent`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Error al obtener partidos recientes');
      return await response.json();
    } catch (error) {
      console.error('Error en getRecentMatches:', error);
      throw error;
    }
  }
}

export default new DashboardService();
