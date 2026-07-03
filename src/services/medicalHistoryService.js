const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

class MedicalHistoryService {
  async getInjuries(athleteId) {
    try {
      const token = localStorage.getItem('authToken');
      const url = athleteId 
        ? `${API_URL}/medical-history?athleteId=${athleteId}`
        : `${API_URL}/medical-history`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Error al obtener registros médicos');
      return await response.json();
    } catch (error) {
      console.error('Error en getInjuries:', error);
      throw error;
    }
  }

  async createInjury(injuryData) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/medical-history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(injuryData)
      });
      if (!response.ok) throw new Error('Error al registrar lesión');
      return await response.json();
    } catch (error) {
      console.error('Error en createInjury:', error);
      throw error;
    }
  }

  async updateInjury(injuryId, injuryData) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/medical-history/${injuryId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(injuryData)
      });
      if (!response.ok) throw new Error('Error al actualizar registro médico');
      return await response.json();
    } catch (error) {
      console.error('Error en updateInjury:', error);
      throw error;
    }
  }

  async addProgress(injuryId, progressData) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/medical-history/${injuryId}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(progressData)
      });
      if (!response.ok) throw new Error('Error al agregar progreso de lesión');
      return await response.json();
    } catch (error) {
      console.error('Error en addProgress:', error);
      throw error;
    }
  }
}

export default new MedicalHistoryService();
