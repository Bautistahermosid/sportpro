import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Calendar, Heart, Target, Zap, Bell, Shield, Lock, Eye, EyeOff, Download, Upload, Trash2, Edit, Save, X, Plus, Settings, Palette, Globe, Clock, Volume2, VolumeX, Wifi, WifiOff, Battery, BatteryLow, Sun, Moon, Monitor, Smartphone, Tablet, Camera, Mic, MicOff, Video, VideoOff, Activity, TrendingUp, Award, Trophy, Star, Users, MessageSquare, Share2, Link, Unlink, RefreshCw, AlertTriangle, CheckCircle, Info, HelpCircle, ChevronRight } from 'lucide-react';

const Configuracion = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [editingField, setEditingField] = useState(null);

  // Datos del usuario
  const [userProfile, setUserProfile] = useState({
    name: 'María González',
    email: 'maria.gonzalez@email.com',
    phone: '+34 612 345 678',
    birthDate: '1990-05-15',
    gender: 'female',
    height: 165,
    weight: 58,
    location: 'Madrid, España',
    bio: 'Atleta apasionada por el running y el triatlón. Compitiendo desde 2018.',
    avatar: '👩‍🏃‍♀️',
    level: 'Avanzado',
    joinDate: '2023-01-15',
    totalPoints: 1250,
    achievements: 8,
    streak: 15
  });

  const [preferences, setPreferences] = useState({
    theme: 'dark',
    language: 'es',
    timezone: 'America/Argentina/Buenos_Aires',
    units: 'metric',
    notifications: {
      email: true,
      push: true,
      sms: false,
      achievements: true,
      reminders: true,
      social: true,
      marketing: false
    },
    privacy: {
      profile: 'public',
      activities: 'friends',
      location: 'private',
      biometrics: 'private',
      social: 'public'
    },
    display: {
      showMetrics: true,
      showCharts: true,
      showSocial: true,
      showGoals: true,
      compactMode: false
    }
  });

  const [deviceSettings, setDeviceSettings] = useState({
    connectedDevices: [
      { id: 1, name: 'Apple Watch Series 8', type: 'watch', status: 'connected', battery: 85 },
      { id: 2, name: 'Garmin Forerunner 945', type: 'watch', status: 'connected', battery: 92 },
      { id: 3, name: 'Polar H10', type: 'heartrate', status: 'connected', battery: 78 },
      { id: 4, name: 'iPhone 14 Pro', type: 'phone', status: 'connected', battery: 45 }
    ],
    syncSettings: {
      autoSync: true,
      syncInterval: 15,
      wifiOnly: false,
      backgroundSync: true
    }
  });

  const [appSettings, setAppSettings] = useState({
    dataRetention: 365,
    autoBackup: true,
    cloudSync: true,
    analytics: true,
    crashReports: true,
    betaFeatures: false,
    debugMode: false
  });

  const tabs = [
    { id: 'profile', label: 'Perfil', icon: User },
    { id: 'preferences', label: 'Preferencias', icon: Settings },
    { id: 'notifications', label: 'Notificaciones', icon: Bell },
    { id: 'privacy', label: 'Privacidad', icon: Shield },
    { id: 'devices', label: 'Dispositivos', icon: Activity },
    { id: 'data', label: 'Datos', icon: Download },
    { id: 'about', label: 'Acerca de', icon: Info }
  ];

  const TabButton = ({ tab, active, onClick }) => (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
        active ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-800'
      }`}
    >
      <tab.icon size={20} />
      <span className="font-medium">{tab.label}</span>
    </button>
  );

  const ToggleSwitch = ({ checked, onChange, disabled = false }) => (
    <button
      onClick={onChange}
      disabled={disabled}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        checked ? 'bg-blue-600' : 'bg-gray-600'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );

  const handleSave = () => {
    // Aquí se implementaría la lógica para guardar los cambios
    console.log('Guardando configuración...');
    setShowEditModal(false);
  };

  const handleExport = () => {
    // Aquí se implementaría la lógica para exportar datos
    console.log('Exportando datos...');
    setShowExportModal(false);
  };

  const handleDeleteAccount = () => {
    // Aquí se implementaría la lógica para eliminar la cuenta
    console.log('Eliminando cuenta...');
    setShowDeleteModal(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 sticky top-6">
              <h2 className="text-xl font-bold mb-6">Configuración</h2>
              <nav className="space-y-2">
                {tabs.map(tab => (
                  <TabButton
                    key={tab.id}
                    tab={tab}
                    active={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                  />
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold">Información Personal</h3>
                    <button 
                      onClick={() => setShowEditModal(true)}
                      className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                    >
                      <Edit size={20} />
                      Editar
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Nombre</label>
                      <div className="flex items-center gap-3">
                        <input 
                          type="text" 
                          value={userProfile.name}
                          onChange={(e) => setUserProfile({...userProfile, name: e.target.value})}
                          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                        />
                        <button className="p-2 text-gray-400 hover:text-white">
                          <Edit size={16} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Email</label>
                      <div className="flex items-center gap-3">
                        <input 
                          type="email" 
                          value={userProfile.email}
                          onChange={(e) => setUserProfile({...userProfile, email: e.target.value})}
                          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                        />
                        <button className="p-2 text-gray-400 hover:text-white">
                          <Edit size={16} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Teléfono</label>
                      <div className="flex items-center gap-3">
                        <input 
                          type="tel" 
                          value={userProfile.phone}
                          onChange={(e) => setUserProfile({...userProfile, phone: e.target.value})}
                          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                        />
                        <button className="p-2 text-gray-400 hover:text-white">
                          <Edit size={16} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Ubicación</label>
                      <div className="flex items-center gap-3">
                        <input 
                          type="text" 
                          value={userProfile.location}
                          onChange={(e) => setUserProfile({...userProfile, location: e.target.value})}
                          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                        />
                        <button className="p-2 text-gray-400 hover:text-white">
                          <Edit size={16} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Fecha de Nacimiento</label>
                      <input 
                        type="date" 
                        value={userProfile.birthDate}
                        onChange={(e) => setUserProfile({...userProfile, birthDate: e.target.value})}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Género</label>
                      <select 
                        value={userProfile.gender}
                        onChange={(e) => setUserProfile({...userProfile, gender: e.target.value})}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                      >
                        <option value="female">Femenino</option>
                        <option value="male">Masculino</option>
                        <option value="other">Otro</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-6">
                    <label className="block text-sm font-medium mb-2">Biografía</label>
                    <textarea 
                      value={userProfile.bio}
                      onChange={(e) => setUserProfile({...userProfile, bio: e.target.value})}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 h-20"
                      placeholder="Cuéntanos sobre ti..."
                    />
                  </div>
                </div>

                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-6">Estadísticas del Perfil</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-400">{userProfile.totalPoints}</div>
                      <div className="text-sm text-gray-400">Puntos Totales</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-400">{userProfile.achievements}</div>
                      <div className="text-sm text-gray-400">Logros</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-yellow-400">{userProfile.streak}</div>
                      <div className="text-sm text-gray-400">Días de Racha</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
              <div className="space-y-6">
                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-6">Preferencias Generales</h3>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Tema</h4>
                        <p className="text-sm text-gray-400">Elige entre tema claro u oscuro</p>
                      </div>
                      <select 
                        value={preferences.theme}
                        onChange={(e) => setPreferences({...preferences, theme: e.target.value})}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                      >
                        <option value="dark">Oscuro</option>
                        <option value="light">Claro</option>
                        <option value="auto">Automático</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Idioma</h4>
                        <p className="text-sm text-gray-400">Idioma de la interfaz</p>
                      </div>
                      <select 
                        value={preferences.language}
                        onChange={(e) => setPreferences({...preferences, language: e.target.value})}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                      >
                        <option value="es">Español</option>
                        <option value="en">English</option>
                        <option value="fr">Français</option>
                        <option value="de">Deutsch</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Zona Horaria</h4>
                        <p className="text-sm text-gray-400">Tu zona horaria local</p>
                      </div>
                      <select 
                        value={preferences.timezone}
                        onChange={(e) => setPreferences({...preferences, timezone: e.target.value})}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                      >
                        <option value="Europe/Madrid">Madrid (GMT+1)</option>
                        <option value="Europe/London">Londres (GMT+0)</option>
                        <option value="America/Argentina/Buenos_Aires">Buenos Aires (GMT-3)</option>
                        <option value="America/New_York">Nueva York (GMT-5)</option>
                        <option value="America/Los_Angeles">Los Ángeles (GMT-8)</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Unidades</h4>
                        <p className="text-sm text-gray-400">Sistema de unidades preferido</p>
                      </div>
                      <select 
                        value={preferences.units}
                        onChange={(e) => setPreferences({...preferences, units: e.target.value})}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                      >
                        <option value="metric">Métrico (km, kg)</option>
                        <option value="imperial">Imperial (mi, lb)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-6">Preferencias de Visualización</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Mostrar Métricas</h4>
                        <p className="text-sm text-gray-400">Mostrar métricas detalladas en el dashboard</p>
                      </div>
                      <ToggleSwitch 
                        checked={preferences.display.showMetrics}
                        onChange={() => setPreferences({
                          ...preferences, 
                          display: {...preferences.display, showMetrics: !preferences.display.showMetrics}
                        })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Mostrar Gráficos</h4>
                        <p className="text-sm text-gray-400">Mostrar gráficos y visualizaciones</p>
                      </div>
                      <ToggleSwitch 
                        checked={preferences.display.showCharts}
                        onChange={() => setPreferences({
                          ...preferences, 
                          display: {...preferences.display, showCharts: !preferences.display.showCharts}
                        })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Modo Compacto</h4>
                        <p className="text-sm text-gray-400">Interfaz más compacta para pantallas pequeñas</p>
                      </div>
                      <ToggleSwitch 
                        checked={preferences.display.compactMode}
                        onChange={() => setPreferences({
                          ...preferences, 
                          display: {...preferences.display, compactMode: !preferences.display.compactMode}
                        })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-6">Configuración de Notificaciones</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Notificaciones por Email</h4>
                        <p className="text-sm text-gray-400">Recibir notificaciones por correo electrónico</p>
                      </div>
                      <ToggleSwitch 
                        checked={preferences.notifications.email}
                        onChange={() => setPreferences({
                          ...preferences, 
                          notifications: {...preferences.notifications, email: !preferences.notifications.email}
                        })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Notificaciones Push</h4>
                        <p className="text-sm text-gray-400">Recibir notificaciones en el dispositivo</p>
                      </div>
                      <ToggleSwitch 
                        checked={preferences.notifications.push}
                        onChange={() => setPreferences({
                          ...preferences, 
                          notifications: {...preferences.notifications, push: !preferences.notifications.push}
                        })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Notificaciones de Logros</h4>
                        <p className="text-sm text-gray-400">Notificaciones cuando completes objetivos</p>
                      </div>
                      <ToggleSwitch 
                        checked={preferences.notifications.achievements}
                        onChange={() => setPreferences({
                          ...preferences, 
                          notifications: {...preferences.notifications, achievements: !preferences.notifications.achievements}
                        })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Recordatorios de Entrenamiento</h4>
                        <p className="text-sm text-gray-400">Recordatorios para tus sesiones programadas</p>
                      </div>
                      <ToggleSwitch 
                        checked={preferences.notifications.reminders}
                        onChange={() => setPreferences({
                          ...preferences, 
                          notifications: {...preferences.notifications, reminders: !preferences.notifications.reminders}
                        })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Actividad Social</h4>
                        <p className="text-sm text-gray-400">Notificaciones de amigos y comunidad</p>
                      </div>
                      <ToggleSwitch 
                        checked={preferences.notifications.social}
                        onChange={() => setPreferences({
                          ...preferences, 
                          notifications: {...preferences.notifications, social: !preferences.notifications.social}
                        })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Privacy Tab */}
            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-6">Configuración de Privacidad</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Visibilidad del Perfil</h4>
                        <p className="text-sm text-gray-400">Quién puede ver tu perfil</p>
                      </div>
                      <select 
                        value={preferences.privacy.profile}
                        onChange={(e) => setPreferences({...preferences, privacy: {...preferences.privacy, profile: e.target.value}})}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                      >
                        <option value="public">Público</option>
                        <option value="friends">Solo Amigos</option>
                        <option value="private">Privado</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Actividades</h4>
                        <p className="text-sm text-gray-400">Quién puede ver tus actividades</p>
                      </div>
                      <select 
                        value={preferences.privacy.activities}
                        onChange={(e) => setPreferences({...preferences, privacy: {...preferences.privacy, activities: e.target.value}})}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                      >
                        <option value="public">Público</option>
                        <option value="friends">Solo Amigos</option>
                        <option value="private">Privado</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Ubicación</h4>
                        <p className="text-sm text-gray-400">Compartir ubicación en actividades</p>
                      </div>
                      <select 
                        value={preferences.privacy.location}
                        onChange={(e) => setPreferences({...preferences, privacy: {...preferences.privacy, location: e.target.value}})}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                      >
                        <option value="public">Siempre</option>
                        <option value="friends">Solo Amigos</option>
                        <option value="private">Nunca</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Datos Biométricos</h4>
                        <p className="text-sm text-gray-400">Compartir métricas de salud</p>
                      </div>
                      <select 
                        value={preferences.privacy.biometrics}
                        onChange={(e) => setPreferences({...preferences, privacy: {...preferences.privacy, biometrics: e.target.value}})}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                      >
                        <option value="public">Público</option>
                        <option value="friends">Solo Amigos</option>
                        <option value="private">Privado</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-6">Seguridad</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Autenticación de Dos Factores</h4>
                        <p className="text-sm text-gray-400">Añadir una capa extra de seguridad</p>
                      </div>
                      <button className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors">
                        Activar
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Cambiar Contraseña</h4>
                        <p className="text-sm text-gray-400">Actualizar tu contraseña</p>
                      </div>
                      <button className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-lg transition-colors">
                        Cambiar
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Sesiones Activas</h4>
                        <p className="text-sm text-gray-400">Gestionar dispositivos conectados</p>
                      </div>
                      <button className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-lg transition-colors">
                        Ver Sesiones
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Devices Tab */}
            {activeTab === 'devices' && (
              <div className="space-y-6">
                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-6">Dispositivos Conectados</h3>
                  <div className="space-y-4">
                    {deviceSettings.connectedDevices.map(device => (
                      <div key={device.id} className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="text-2xl">
                            {device.type === 'watch' ? '⌚' : 
                             device.type === 'heartrate' ? '❤️' : 
                             device.type === 'phone' ? '📱' : '📱'}
                          </div>
                          <div>
                            <h4 className="font-semibold">{device.name}</h4>
                            <p className="text-sm text-gray-400 capitalize">{device.type}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-sm text-gray-400">Batería</p>
                            <p className="font-semibold">{device.battery}%</p>
                          </div>
                          <div className={`w-3 h-3 rounded-full ${
                            device.status === 'connected' ? 'bg-green-500' : 'bg-red-500'
                          }`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-6">Configuración de Sincronización</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Sincronización Automática</h4>
                        <p className="text-sm text-gray-400">Sincronizar datos automáticamente</p>
                      </div>
                      <ToggleSwitch 
                        checked={deviceSettings.syncSettings.autoSync}
                        onChange={() => setDeviceSettings({
                          ...deviceSettings, 
                          syncSettings: {...deviceSettings.syncSettings, autoSync: !deviceSettings.syncSettings.autoSync}
                        })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Solo con WiFi</h4>
                        <p className="text-sm text-gray-400">Sincronizar solo cuando hay WiFi</p>
                      </div>
                      <ToggleSwitch 
                        checked={deviceSettings.syncSettings.wifiOnly}
                        onChange={() => setDeviceSettings({
                          ...deviceSettings, 
                          syncSettings: {...deviceSettings.syncSettings, wifiOnly: !deviceSettings.syncSettings.wifiOnly}
                        })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Intervalo de Sincronización</h4>
                        <p className="text-sm text-gray-400">Frecuencia de sincronización</p>
                      </div>
                      <select 
                        value={deviceSettings.syncSettings.syncInterval}
                        onChange={(e) => setDeviceSettings({
                          ...deviceSettings, 
                          syncSettings: {...deviceSettings.syncSettings, syncInterval: parseInt(e.target.value)}
                        })}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                      >
                        <option value={5}>5 minutos</option>
                        <option value={15}>15 minutos</option>
                        <option value={30}>30 minutos</option>
                        <option value={60}>1 hora</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Data Tab */}
            {activeTab === 'data' && (
              <div className="space-y-6">
                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-6">Gestión de Datos</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-semibold">Exportar Datos</h4>
                      <p className="text-sm text-gray-400">Descarga todos tus datos en formato JSON</p>
                      <button 
                        onClick={() => setShowExportModal(true)}
                        className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                      >
                        <Download size={20} />
                        Exportar Datos
                      </button>
                    </div>

                    <div className="space-y-4">
                      <h4 className="font-semibold">Importar Datos</h4>
                      <p className="text-sm text-gray-400">Importa datos desde otro dispositivo</p>
                      <button className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
                        <Upload size={20} />
                        Importar Datos
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-6">Configuración de Datos</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Retención de Datos</h4>
                        <p className="text-sm text-gray-400">Cuánto tiempo mantener los datos</p>
                      </div>
                      <select 
                        value={appSettings.dataRetention}
                        onChange={(e) => setAppSettings({...appSettings, dataRetention: parseInt(e.target.value)})}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                      >
                        <option value={30}>30 días</option>
                        <option value={90}>90 días</option>
                        <option value={365}>1 año</option>
                        <option value={1095}>3 años</option>
                        <option value={-1}>Para siempre</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Respaldo Automático</h4>
                        <p className="text-sm text-gray-400">Crear respaldos automáticos</p>
                      </div>
                      <ToggleSwitch 
                        checked={appSettings.autoBackup}
                        onChange={() => setAppSettings({...appSettings, autoBackup: !appSettings.autoBackup})}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">Sincronización en la Nube</h4>
                        <p className="text-sm text-gray-400">Sincronizar con servicios en la nube</p>
                      </div>
                      <ToggleSwitch 
                        checked={appSettings.cloudSync}
                        onChange={() => setAppSettings({...appSettings, cloudSync: !appSettings.cloudSync})}
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-6">
                  <h3 className="text-xl font-bold mb-4 text-red-400">Zona de Peligro</h3>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-red-400">Eliminar Cuenta</h4>
                      <p className="text-sm text-gray-400">Eliminar permanentemente tu cuenta y todos los datos</p>
                      <button 
                        onClick={() => setShowDeleteModal(true)}
                        className="mt-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                      >
                        <Trash2 size={20} />
                        Eliminar Cuenta
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* About Tab */}
            {activeTab === 'about' && (
              <div className="space-y-6">
                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-6">Información de la Aplicación</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Versión</span>
                      <span className="font-semibold">1.0.0</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Última Actualización</span>
                      <span className="font-semibold">15 Oct 2025</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Tamaño de la App</span>
                      <span className="font-semibold">45.2 MB</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Desarrollador</span>
                      <span className="font-semibold">SportsPro Team</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-6">Soporte</h3>
                  <div className="space-y-4">
                    <button className="w-full flex items-center justify-between p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                      <span>Centro de Ayuda</span>
                      <ChevronRight size={20} />
                    </button>
                    <button className="w-full flex items-center justify-between p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                      <span>Contactar Soporte</span>
                      <ChevronRight size={20} />
                    </button>
                    <button className="w-full flex items-center justify-between p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                      <span>Reportar un Problema</span>
                      <ChevronRight size={20} />
                    </button>
                    <button className="w-full flex items-center justify-between p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                      <span>Sugerir una Mejora</span>
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowEditModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-2xl w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <h3 className="text-2xl font-bold">Editar Perfil</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Avatar</label>
                  <div className="flex items-center gap-4">
                    <div className="text-4xl">{userProfile.avatar}</div>
                    <button className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors">
                      Cambiar Avatar
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Nivel de Experiencia</label>
                  <select 
                    value={userProfile.level}
                    onChange={(e) => setUserProfile({...userProfile, level: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                  >
                    <option value="Principiante">Principiante</option>
                    <option value="Intermedio">Intermedio</option>
                    <option value="Avanzado">Avanzado</option>
                    <option value="Pro">Pro</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={handleSave}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg transition-colors font-semibold"
                >
                  Guardar Cambios
                </button>
                <button 
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors font-semibold"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowExportModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-2xl w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <h3 className="text-2xl font-bold">Exportar Datos</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Formato de Exportación</label>
                  <select className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2">
                    <option value="json">JSON</option>
                    <option value="csv">CSV</option>
                    <option value="xlsx">Excel</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Rango de Fechas</label>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="date" className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2" />
                    <input type="date" className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Datos a Incluir</label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked className="rounded" />
                      <span>Actividades</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked className="rounded" />
                      <span>Datos Biométricos</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked className="rounded" />
                      <span>Objetivos</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked className="rounded" />
                      <span>Configuración</span>
                    </label>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={handleExport}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg transition-colors font-semibold"
                >
                  Exportar Datos
                </button>
                <button 
                  onClick={() => setShowExportModal(false)}
                  className="px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors font-semibold"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowDeleteModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-2xl w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <h3 className="text-2xl font-bold text-red-400">Eliminar Cuenta</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="text-red-400" size={20} />
                    <span className="font-semibold text-red-400">Advertencia</span>
                  </div>
                  <p className="text-sm text-gray-300">
                    Esta acción es irreversible. Se eliminarán permanentemente todos tus datos, 
                    actividades, objetivos y configuraciones.
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Escribe "ELIMINAR" para confirmar</label>
                  <input 
                    type="text" 
                    placeholder="ELIMINAR"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={handleDeleteAccount}
                  className="flex-1 bg-red-600 hover:bg-red-700 px-4 py-3 rounded-lg transition-colors font-semibold"
                >
                  Eliminar Cuenta
                </button>
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors font-semibold"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Configuracion;
