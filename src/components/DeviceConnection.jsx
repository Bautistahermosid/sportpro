import React, { useState, useEffect } from 'react';
import { Smartphone, Wifi, WifiOff, RefreshCw, CheckCircle, AlertCircle, Moon, Activity, Heart, Download } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { biometricsService, syncFromGoogleFit } from '../services/biometricsService';

const DeviceConnection = ({ athleteId, onSyncComplete }) => {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [syncStatus, setSyncStatus] = useState('idle'); // idle, syncing, success, error
  const [error, setError] = useState(null);
  const [deviceInfo, setDeviceInfo] = useState(null);

  // Verificar si hay datos sincronizados recientemente
  useEffect(() => {
    checkConnectionStatus();
  }, [athleteId]);

  const checkConnectionStatus = async () => {
    try {
      const data = await biometricsService.getLatestBiometrics(athleteId);
      if (data && data.deviceSource && data.deviceSource !== 'manual') {
        setConnected(true);
        setLastSync(new Date(data.recordedAt));
        setDeviceInfo({
          source: data.deviceSource,
          deviceId: data.deviceId,
        });
      }
    } catch (err) {
      console.error('Error al verificar estado de conexión:', err);
    }
  };

  const handleConnectGoogleFit = async () => {
    setConnecting(true);
    setError(null);
    setSyncStatus('syncing');

    try {
      // Simulación de conexión con Google Fit
      // En producción, esto requeriría OAuth 2.0 con Google
      // Por ahora, simulamos la obtención de datos
      
      // Mostrar instrucciones para conectar
      alert(
        'Para conectar con Google Fit:\n\n' +
        '1. Necesitas una aplicación Android que sincronice datos\n' +
        '2. O usa la API de Google Fit con OAuth 2.0\n' +
        '3. Los datos se sincronizarán automáticamente cuando estén disponibles\n\n' +
        'Por ahora, puedes usar el botón "Sincronizar Datos de Prueba" para probar la funcionalidad.'
      );

      // Simulación de datos de prueba
      const mockData = {
        deviceId: `android_${Date.now()}`,
        weight: 72.5,
        restingHeartRate: 58,
        maxHeartRate: 185,
        sleep: {
          totalSleepTime: 450, // 7.5 horas en minutos
          deepSleep: 90,
          lightSleep: 270,
          remSleep: 90,
          awakeTime: 30,
          sleepEfficiency: 94,
          bedtime: new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString(),
          wakeTime: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
          latency: 8,
        },
        activity: {
          steps: 12500,
          distance: 8500, // metros
          calories: 2800,
          activeMinutes: 45,
          heartRateZones: {
            zone1: 45,
            zone2: 120,
            zone3: 85,
            zone4: 35,
            zone5: 15,
          },
        },
        sleepScore: 87,
        recordedAt: new Date().toISOString(),
      };

      await syncFromGoogleFit(athleteId, mockData);
      setConnected(true);
      setLastSync(new Date());
      setDeviceInfo({
        source: 'google_fit',
        deviceId: mockData.deviceId,
      });
      setSyncStatus('success');
      setTimeout(() => setSyncStatus('idle'), 3000);
      if (onSyncComplete) {
        onSyncComplete();
      }
    } catch (err) {
      setError(err.message || 'Error al conectar con Google Fit');
      setSyncStatus('error');
      setTimeout(() => setSyncStatus('idle'), 5000);
    } finally {
      setConnecting(false);
    }
  };

  const handleSyncNow = async () => {
    setSyncStatus('syncing');
    setError(null);

    try {
      await checkConnectionStatus();
      setSyncStatus('success');
      setTimeout(() => setSyncStatus('idle'), 3000);
    } catch (err) {
      setError(err.message || 'Error al sincronizar');
      setSyncStatus('error');
      setTimeout(() => setSyncStatus('idle'), 5000);
    }
  };

  const handleTestSync = async () => {
    setConnecting(true);
    setError(null);
    setSyncStatus('syncing');

    try {
      // Datos de prueba simulados
      const testData = {
        deviceId: `test_device_${Date.now()}`,
        weight: 72.5 + (Math.random() * 2 - 1),
        restingHeartRate: 58 + Math.floor(Math.random() * 5),
        maxHeartRate: 185,
        sleep: {
          totalSleepTime: 420 + Math.floor(Math.random() * 60),
          deepSleep: 80 + Math.floor(Math.random() * 30),
          lightSleep: 240 + Math.floor(Math.random() * 60),
          remSleep: 80 + Math.floor(Math.random() * 30),
          awakeTime: 20 + Math.floor(Math.random() * 20),
          sleepEfficiency: 90 + Math.floor(Math.random() * 10),
          bedtime: new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString(),
          wakeTime: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
          latency: 5 + Math.floor(Math.random() * 10),
        },
        activity: {
          steps: 10000 + Math.floor(Math.random() * 5000),
          distance: 7000 + Math.floor(Math.random() * 3000),
          calories: 2500 + Math.floor(Math.random() * 500),
          activeMinutes: 40 + Math.floor(Math.random() * 20),
          heartRateZones: {
            zone1: 40 + Math.floor(Math.random() * 20),
            zone2: 110 + Math.floor(Math.random() * 30),
            zone3: 75 + Math.floor(Math.random() * 30),
            zone4: 30 + Math.floor(Math.random() * 15),
            zone5: 10 + Math.floor(Math.random() * 10),
          },
        },
        sleepScore: 80 + Math.floor(Math.random() * 15),
        recordedAt: new Date().toISOString(),
      };

      await syncFromGoogleFit(athleteId, testData);
      setConnected(true);
      setLastSync(new Date());
      setDeviceInfo({
        source: 'test_device',
        deviceId: testData.deviceId,
      });
      setSyncStatus('success');
      setTimeout(() => setSyncStatus('idle'), 3000);
      if (onSyncComplete) {
        onSyncComplete();
      }
    } catch (err) {
      setError(err.message || 'Error al sincronizar datos de prueba');
      setSyncStatus('error');
      setTimeout(() => setSyncStatus('idle'), 5000);
    } finally {
      setConnecting(false);
    }
  };

  const formatLastSync = (date) => {
    if (!date) return 'Nunca';
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Hace un momento';
    if (minutes < 60) return `Hace ${minutes} minuto${minutes > 1 ? 's' : ''}`;
    if (hours < 24) return `Hace ${hours} hora${hours > 1 ? 's' : ''}`;
    return `Hace ${days} día${days > 1 ? 's' : ''}`;
  };

  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-lg ${connected ? 'bg-green-500/20' : 'bg-gray-800'}`}>
            {connected ? (
              <Wifi className="text-green-400" size={24} />
            ) : (
              <WifiOff className="text-gray-400" size={24} />
            )}
          </div>
          <div>
            <h3 className="text-xl font-bold">Conexión con Dispositivos</h3>
            <p className="text-sm text-gray-400">
              {connected ? 'Conectado' : 'No conectado'}
            </p>
          </div>
        </div>
        {connected && (
          <button
            onClick={handleSyncNow}
            disabled={syncStatus === 'syncing'}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw
              className={syncStatus === 'syncing' ? 'animate-spin' : ''}
              size={20}
            />
            Sincronizar Ahora
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 bg-red-500/10 border border-red-500/50 rounded-lg p-3 flex items-center gap-2">
          <AlertCircle className="text-red-400" size={20} />
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {syncStatus === 'success' && (
        <div className="mb-4 bg-green-500/10 border border-green-500/50 rounded-lg p-3 flex items-center gap-2">
          <CheckCircle className="text-green-400" size={20} />
          <p className="text-green-400 text-sm">Datos sincronizados correctamente</p>
        </div>
      )}

      {connected && deviceInfo && (
        <div className="mb-6 p-4 bg-gray-800 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Fuente de datos:</span>
            <span className="text-sm font-semibold capitalize">
              {deviceInfo.source.replace('_', ' ')}
            </span>
          </div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">ID del dispositivo:</span>
            <span className="text-sm text-gray-300 font-mono text-xs">
              {deviceInfo.deviceId.substring(0, 20)}...
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">Última sincronización:</span>
            <span className="text-sm text-gray-300">{formatLastSync(lastSync)}</span>
          </div>
        </div>
      )}

      <div className="space-y-3">
        <button
          onClick={handleConnectGoogleFit}
          disabled={connecting || syncStatus === 'syncing'}
          className="w-full flex items-center justify-between p-4 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
        >
          <div className="flex items-center gap-3">
            <Smartphone className="text-blue-400" size={24} />
            <div className="text-left">
              <p className="font-semibold">Conectar con Google Fit</p>
              <p className="text-sm text-gray-400">Sincroniza datos de sueño y actividad</p>
            </div>
          </div>
          {connecting && <RefreshCw className="animate-spin text-blue-400" size={20} />}
        </button>

        <button
          onClick={handleTestSync}
          disabled={connecting || syncStatus === 'syncing'}
          className="w-full flex items-center justify-between p-4 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
        >
          <div className="flex items-center gap-3">
            <Download className="text-green-400" size={24} />
            <div className="text-left">
              <p className="font-semibold">Sincronizar Datos de Prueba</p>
              <p className="text-sm text-gray-400">Prueba la funcionalidad con datos simulados</p>
            </div>
          </div>
          {connecting && <RefreshCw className="animate-spin text-green-400" size={20} />}
        </button>
      </div>

      <div className="mt-6 pt-6 border-t border-gray-800">
        <h4 className="font-semibold mb-3">Datos que se pueden sincronizar:</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="flex items-center gap-2 p-3 bg-gray-800 rounded-lg">
            <Moon className="text-purple-400" size={20} />
            <span className="text-sm">Datos de Sueño</span>
          </div>
          <div className="flex items-center gap-2 p-3 bg-gray-800 rounded-lg">
            <Activity className="text-blue-400" size={20} />
            <span className="text-sm">Actividad Física</span>
          </div>
          <div className="flex items-center gap-2 p-3 bg-gray-800 rounded-lg">
            <Heart className="text-red-400" size={20} />
            <span className="text-sm">Frecuencia Cardíaca</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeviceConnection;

