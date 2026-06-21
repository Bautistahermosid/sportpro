const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Servicio para gestionar clubes
 */
class ClubService {
  /**
   * Obtener todos los clubes
   * @returns {Promise<Array>} - Lista de clubes
   */
  async getAllClubs() {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/clubs`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al obtener clubes');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en getAllClubs:', error);
      throw error;
    }
  }

  /**
   * Obtener clubes activos
   * @returns {Promise<Array>} - Lista de clubes activos
   */
  async getActiveClubs() {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/clubs/active`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al obtener clubes activos');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en getActiveClubs:', error);
      throw error;
    }
  }

  /**
   * Obtener un club por ID
   * @param {number} clubId - ID del club
   * @returns {Promise<Object>} - Información del club
   */
  async getClubById(clubId) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/clubs/${clubId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al obtener club');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en getClubById:', error);
      throw error;
    }
  }

  /**
   * Crear un nuevo club
   * @param {Object} clubData - Datos del club
   * @returns {Promise<Object>} - Club creado
   */
  async createClub(clubData) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/clubs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(clubData)
      });

      if (!response.ok) {
        throw new Error('Error al crear club');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en createClub:', error);
      throw error;
    }
  }

  /**
   * Actualizar un club
   * @param {number} clubId - ID del club
   * @param {Object} clubData - Datos a actualizar
   * @returns {Promise<Object>} - Club actualizado
   */
  async updateClub(clubId, clubData) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/clubs/${clubId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(clubData)
      });

      if (!response.ok) {
        throw new Error('Error al actualizar club');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en updateClub:', error);
      throw error;
    }
  }

  /**
   * Eliminar un club
   * @param {number} clubId - ID del club
   * @returns {Promise<void>}
   */
  async deleteClub(clubId) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/clubs/${clubId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al eliminar club');
      }
    } catch (error) {
      console.error('Error en deleteClub:', error);
      throw error;
    }
  }

  /**
   * Activar/desactivar un club
   * @param {number} clubId - ID del club
   * @returns {Promise<Object>} - Club actualizado
   */
  async toggleClubActive(clubId) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/clubs/${clubId}/toggle-active`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al cambiar estado del club');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en toggleClubActive:', error);
      throw error;
    }
  }

  /**
   * Obtener equipos de un club
   * @param {number} clubId - ID del club
   * @returns {Promise<Array>} - Lista de equipos del club
   */
  async getClubTeams(clubId) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/teams/club/${clubId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al obtener equipos del club');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en getClubTeams:', error);
      throw error;
    }
  }

  /**
   * Crear un equipo (división) en un club
   * @param {Object} teamData - Datos del equipo (debe incluir clubId)
   * @returns {Promise<Object>} - Equipo creado
   */
  async createTeam(teamData) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/teams`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(teamData)
      });

      if (!response.ok) {
        throw new Error('Error al crear equipo');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en createTeam:', error);
      throw error;
    }
  }
}

export default new ClubService();
