const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Servicio para gestionar usuarios
 */
class UserService {
  /**
   * Completar el proceso de onboarding de un usuario
   * @param {number} userId - ID del usuario
   * @param {Object} onboardingData - Datos del onboarding
   * @param {number} onboardingData.teamId - ID del equipo seleccionado
   * @param {string} onboardingData.sport - Deporte practicado
   * @param {string} onboardingData.position - Posición o rol
   * @returns {Promise<Object>} - Usuario actualizado
   */
  async completeOnboarding(userId, onboardingData) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/users/${userId}/complete-onboarding`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(onboardingData)
      });

      if (!response.ok) {
        throw new Error('Error al completar el onboarding');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en completeOnboarding:', error);
      throw error;
    }
  }

  /**
   * Obtener información del usuario
   * @param {number} userId - ID del usuario
   * @returns {Promise<Object>} - Información del usuario
   */
  async getUser(userId) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/users/${userId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al obtener información del usuario');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en getUser:', error);
      throw error;
    }
  }

  /**
   * Actualizar información del usuario
   * @param {number} userId - ID del usuario
   * @param {Object} userData - Datos a actualizar
   * @returns {Promise<Object>} - Usuario actualizado
   */
  async updateUser(userId, userData) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/users/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(userData)
      });

      if (!response.ok) {
        throw new Error('Error al actualizar usuario');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en updateUser:', error);
      throw error;
    }
  }

  /**
   * Obtener todos los usuarios del club
   * @returns {Promise<Array>} - Lista de usuarios
   */
  async getUsers() {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/users`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al obtener usuarios');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en getUsers:', error);
      throw error;
    }
  }

  /**
   * Crear un nuevo usuario en el club
   * @param {Object} userData - Datos del usuario
   * @returns {Promise<Object>} - Usuario creado
   */
  async createUser(userData) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(userData)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Error al crear usuario');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en createUser:', error);
      throw error;
    }
  }

  /**
   * Eliminar un usuario del club
   * @param {number} userId - ID del usuario
   * @returns {Promise<void>}
   */
  async deleteUser(userId) {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al eliminar usuario');
      }
    } catch (error) {
      console.error('Error en deleteUser:', error);
      throw error;
    }
  }
}

export default new UserService();
