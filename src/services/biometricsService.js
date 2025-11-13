const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const getAuthToken = () => {
  return localStorage.getItem('token');
};

const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    // Si es 404, no es un error crítico para algunos endpoints
    if (response.status === 404 && options.allow404) {
      return null;
    }
    const error = await response.json().catch(() => ({ message: 'Error desconocido' }));
    throw new Error(error.message || `Error ${response.status}`);
  }

  return response.json();
};

export const biometricsService = {
  // Sincronizar datos desde un dispositivo Android/Google Fit
  async syncDeviceData(data) {
    return apiRequest('/biometrics/sync-device', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Obtener datos de sueño
  async getSleepData(athleteId, days = 7) {
    try {
      return await apiRequest(`/biometrics/sleep/${athleteId}?days=${days}`, { allow404: true }) || [];
    } catch (error) {
      if (error.message.includes('404')) {
        return [];
      }
      throw error;
    }
  },

  // Obtener datos de actividad
  async getActivityData(athleteId, days = 7) {
    try {
      return await apiRequest(`/biometrics/activity/${athleteId}?days=${days}`, { allow404: true }) || [];
    } catch (error) {
      if (error.message.includes('404')) {
        return [];
      }
      throw error;
    }
  },

  // Obtener todos los datos biométricos
  async getAllBiometrics(athleteId) {
    return apiRequest(`/biometrics?athleteId=${athleteId}`);
  },

  // Obtener los datos más recientes
  async getLatestBiometrics(athleteId) {
    try {
      return await apiRequest(`/biometrics/latest/${athleteId}`, { allow404: true });
    } catch (error) {
      if (error.message.includes('404')) {
        return null;
      }
      throw error;
    }
  },

  // Crear datos biométricos manualmente
  async createBiometricData(data) {
    return apiRequest('/biometrics', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Obtener datos de uso de celular
  async getPhoneUsageData(athleteId, days = 7) {
    try {
      return await apiRequest(`/biometrics/phone-usage/${athleteId}?days=${days}`, { allow404: true }) || [];
    } catch (error) {
      if (error.message.includes('404')) {
        return [];
      }
      throw error;
    }
  },

  // Obtener datos de ciclo hormonal
  async getHormonalCycleData(athleteId) {
    try {
      return await apiRequest(`/biometrics/hormonal-cycle/${athleteId}`, { allow404: true }) || [];
    } catch (error) {
      if (error.message.includes('404')) {
        return [];
      }
      throw error;
    }
  },
};

// Helper para sincronizar datos desde Google Fit
export const syncFromGoogleFit = async (athleteId, googleFitData) => {
  const sleepData = googleFitData.sleep ? {
    totalSleepTime: googleFitData.sleep.totalSleepTime || 0,
    deepSleep: googleFitData.sleep.deepSleep || 0,
    lightSleep: googleFitData.sleep.lightSleep || 0,
    remSleep: googleFitData.sleep.remSleep || 0,
    awakeTime: googleFitData.sleep.awakeTime || 0,
    sleepEfficiency: googleFitData.sleep.sleepEfficiency || 0,
    bedtime: googleFitData.sleep.bedtime,
    wakeTime: googleFitData.sleep.wakeTime,
    latency: googleFitData.sleep.latency || 0,
  } : undefined;

  const activityData = googleFitData.activity ? {
    steps: googleFitData.activity.steps || 0,
    distance: googleFitData.activity.distance || 0,
    calories: googleFitData.activity.calories || 0,
    activeMinutes: googleFitData.activity.activeMinutes || 0,
    heartRateZones: googleFitData.activity.heartRateZones || {
      zone1: 0,
      zone2: 0,
      zone3: 0,
      zone4: 0,
      zone5: 0,
    },
  } : undefined;

  return biometricsService.syncDeviceData({
    athleteId,
    deviceSource: 'google_fit',
    deviceId: googleFitData.deviceId || 'unknown',
    weight: googleFitData.weight,
    restingHeartRate: googleFitData.restingHeartRate,
    maxHeartRate: googleFitData.maxHeartRate,
    sleepData,
    activityData,
    sleepScore: googleFitData.sleepScore,
    recordedAt: googleFitData.recordedAt || new Date().toISOString(),
  });
};

