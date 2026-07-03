const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

class PassMapService {
  async getPassMapData(matchId) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/pass-map/match/${matchId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Error al obtener mapa de pases');
      return await response.json();
    } catch (error) {
      console.error('Error en getPassMapData:', error);
      throw error;
    }
  }

  async savePassMapEvent(eventData) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/pass-map`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(eventData)
      });
      if (!response.ok) throw new Error('Error al guardar evento de pase');
      return await response.json();
    } catch (error) {
      console.error('Error en savePassMapEvent:', error);
      throw error;
    }
  }

  async clearMatch(matchId) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/pass-map/match/${matchId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Error al limpiar mapa de pases');
    } catch (error) {
      console.error('Error en clearMatch:', error);
      throw error;
    }
  }
}

export default new PassMapService();
