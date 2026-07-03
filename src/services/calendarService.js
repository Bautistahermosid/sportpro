const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

class CalendarService {
  async getEvents(teamId) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/calendar-events?teamId=${teamId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Error al obtener eventos del calendario');
      return await response.json();
    } catch (error) {
      console.error('Error en getEvents:', error);
      throw error;
    }
  }

  async createEvent(eventData) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/calendar-events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(eventData)
      });
      if (!response.ok) throw new Error('Error al crear evento del calendario');
      return await response.json();
    } catch (error) {
      console.error('Error en createEvent:', error);
      throw error;
    }
  }

  async updateEvent(eventId, eventData) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/calendar-events/${eventId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(eventData)
      });
      if (!response.ok) throw new Error('Error al actualizar evento');
      return await response.json();
    } catch (error) {
      console.error('Error en updateEvent:', error);
      throw error;
    }
  }

  async deleteEvent(eventId) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/calendar-events/${eventId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Error al eliminar evento');
    } catch (error) {
      console.error('Error en deleteEvent:', error);
      throw error;
    }
  }

  async toggleEventCompleted(eventId, completionData) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/calendar-events/${eventId}/toggle`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(completionData)
      });
      if (!response.ok) throw new Error('Error al alternar estado del evento');
      return await response.json();
    } catch (error) {
      console.error('Error en toggleEventCompleted:', error);
      throw error;
    }
  }
}

export default new CalendarService();
