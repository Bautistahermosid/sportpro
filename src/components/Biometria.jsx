import React, { useState, useEffect } from 'react';
import { Heart, Weight, Activity, Moon, Sun, TrendingUp, Target, Zap, Clock, Plus, Users, Smartphone, Calendar, Bell } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { biometricsService } from '../services/biometricsService';
import DeviceConnection from './DeviceConnection';

const Biometria = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedAthlete, setSelectedAthlete] = useState('all');
  const [biometricData, setBiometricData] = useState(null);
  const [sleepData, setSleepData] = useState([]);
  const [activityData, setActivityData] = useState([]);
  const [phoneData, setPhoneData] = useState([]);
  const [hormonalData, setHormonalData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const { user, isCT } = useAuth();

  // Obtener ID del deportista (por ahora usamos el ID del usuario)
  const athleteId = isCT() && selectedAthlete !== 'all' 
    ? parseInt(selectedAthlete) 
    : user?.id || 1;

  useEffect(() => {
    loadBiometricData();
  }, [athleteId, activeTab]);

  const loadBiometricData = async () => {
    try {
      setLoading(true);
      
      // Obtener datos más recientes
      try {
        const latest = await biometricsService.getLatestBiometrics(athleteId);
        if (latest && latest.id) {
          setBiometricData(latest);
        }
      } catch (err) {
        console.log('No hay datos biométricos recientes:', err);
      }

      // Si está en la pestaña de sueño, cargar datos de sueño
      if (activeTab === 'sleep') {
        try {
          const sleep = await biometricsService.getSleepData(athleteId, 7);
          setSleepData(sleep || []);
        } catch (err) {
          console.log('No hay datos de sueño:', err);
          setSleepData([]);
        }
      }

      // Si está en la pestaña de actividad, cargar datos de actividad
      if (activeTab === 'heart' || activeTab === 'overview') {
        try {
          const activity = await biometricsService.getActivityData(athleteId, 7);
          setActivityData(activity || []);
        } catch (err) {
          console.log('No hay datos de actividad:', err);
          setActivityData([]);
        }
      }

      // Si está en la pestaña de uso de celular, cargar datos de uso de celular
      if (activeTab === 'phone') {
        try {
          const phone = await biometricsService.getPhoneUsageData(athleteId, 7);
          setPhoneData(phone || []);
        } catch (err) {
          console.log('No hay datos de uso de celular:', err);
          setPhoneData([]);
        }
      }

      // Si está en la pestaña de ciclo hormonal, cargar datos de ciclo hormonal
      if (activeTab === 'hormonal') {
        try {
          const hormonal = await biometricsService.getHormonalCycleData(athleteId);
          setHormonalData(hormonal || []);
        } catch (err) {
          console.log('No hay datos de ciclo hormonal:', err);
          setHormonalData([]);
        }
      }
    } catch (error) {
      console.error('Error al cargar datos biométricos:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDefaultBiometricData = () => ({
    current: {
      weight: 72.5,
      height: 175,
      bmi: 23.7,
      bodyFat: 12.3,
      muscleMass: 58.2,
      waterPercentage: 58.5,
      boneDensity: 2.8,
      visceralFat: 8,
      restingHR: 58,
      maxHR: 185,
      vo2Max: 52.3,
      bloodPressure: { systolic: 118, diastolic: 76 },
      bloodSugar: 95,
      cholesterol: 180,
      sleepScore: 87,
      stressLevel: 3.2,
      recoveryScore: 89
    },
    trends: {
      weight: [
        { date: '2025-10-15', value: 73.2 },
        { date: '2025-10-16', value: 73.0 },
        { date: '2025-10-17', value: 72.8 },
        { date: '2025-10-18', value: 72.6 },
        { date: '2025-10-19', value: 72.4 },
        { date: '2025-10-20', value: 72.5 },
        { date: '2025-10-21', value: 72.5 },
      ],
      bodyFat: [
        { date: '2025-10-15', value: 12.8 },
        { date: '2025-10-16', value: 12.6 },
        { date: '2025-10-17', value: 12.5 },
        { date: '2025-10-18', value: 12.4 },
        { date: '2025-10-19', value: 12.3 },
        { date: '2025-10-20', value: 12.3 },
        { date: '2025-10-21', value: 12.3 },
      ],
      muscleMass: [
        { date: '2025-10-15', value: 57.8 },
        { date: '2025-10-16', value: 58.0 },
        { date: '2025-10-17', value: 58.1 },
        { date: '2025-10-18', value: 58.2 },
        { date: '2025-10-19', value: 58.2 },
        { date: '2025-10-20', value: 58.2 },
        { date: '2025-10-21', value: 58.2 },
      ]
    },
    heartRateZones: [
      { zone: 'Zona 1 (Recuperación)', range: '50-60%', time: 45, color: '#10b981' },
      { zone: 'Zona 2 (Aeróbica)', range: '60-70%', time: 120, color: '#3b82f6' },
      { zone: 'Zona 3 (Tempo)', range: '70-80%', time: 85, color: '#f59e0b' },
      { zone: 'Zona 4 (Umbral)', range: '80-90%', time: 35, color: '#ef4444' },
      { zone: 'Zona 5 (Neuromuscular)', range: '90-100%', time: 15, color: '#991b1b' },
    ],
    sleepData: [
      { day: 'Lun', deep: 1.5, light: 4.2, rem: 1.8, awake: 0.5, score: 85 },
      { day: 'Mar', deep: 1.8, light: 4.0, rem: 1.7, awake: 0.5, score: 88 },
      { day: 'Mié', deep: 1.2, light: 4.5, rem: 1.6, awake: 0.7, score: 82 },
      { day: 'Jue', deep: 1.6, light: 4.1, rem: 1.9, awake: 0.4, score: 90 },
      { day: 'Vie', deep: 1.4, light: 4.3, rem: 1.5, awake: 0.8, score: 78 },
      { day: 'Sáb', deep: 2.0, light: 3.8, rem: 2.0, awake: 0.2, score: 92 },
      { day: 'Dom', deep: 1.7, light: 4.0, rem: 1.8, awake: 0.5, score: 87 },
    ],
    weeklyHR: [
      { day: 'Lun', resting: 58, max: 185, avg: 142 },
      { day: 'Mar', resting: 59, max: 182, avg: 138 },
      { day: 'Mié', resting: 61, max: 188, avg: 145 },
      { day: 'Jue', resting: 57, max: 184, avg: 140 },
      { day: 'Vie', resting: 60, max: 186, avg: 143 },
      { day: 'Sáb', resting: 58, max: 190, avg: 148 },
      { day: 'Dom', resting: 56, max: 183, avg: 139 },
    ],
    phoneUsage: [
      { day: 'Lun', hours: 4.5, pickups: 68, notifications: 120 },
      { day: 'Mar', hours: 5.2, pickups: 82, notifications: 145 },
      { day: 'Mié', hours: 6.1, pickups: 95, notifications: 168 },
      { day: 'Jue', hours: 4.8, pickups: 72, notifications: 132 },
      { day: 'Vie', hours: 5.5, pickups: 88, notifications: 156 },
      { day: 'Sáb', hours: 7.2, pickups: 112, notifications: 198 },
      { day: 'Dom', hours: 6.8, pickups: 105, notifications: 185 },
    ],
    hormonalCycle: [
      { day: 1, phase: 'Menstruación', estrogen: 50, progesterone: 5, temperature: 36.4 },
      { day: 5, phase: 'Folicular', estrogen: 80, progesterone: 8, temperature: 36.5 },
      { day: 10, phase: 'Folicular', estrogen: 120, progesterone: 10, temperature: 36.6 },
      { day: 14, phase: 'Ovulación', estrogen: 200, progesterone: 15, temperature: 36.7 },
      { day: 18, phase: 'Lútea', estrogen: 150, progesterone: 80, temperature: 36.8 },
      { day: 22, phase: 'Lútea', estrogen: 100, progesterone: 120, temperature: 36.9 },
      { day: 28, phase: 'Premenstrual', estrogen: 60, progesterone: 40, temperature: 36.5 },
    ]
  });

  // Lista de deportistas (solo visible para CT)
  const athletes = [
    { id: 1, name: 'Juan Pérez', position: 'Delantero', number: 9 },
    { id: 2, name: 'Carlos Rodríguez', position: 'Mediocampista', number: 8 },
    { id: 3, name: 'Miguel García', position: 'Defensor', number: 4 },
    { id: 4, name: 'Luis Martínez', position: 'Portero', number: 1 },
    { id: 5, name: 'Andrés López', position: 'Delantero', number: 7 },
  ];

  // Datos de composición corporal (usar datos reales si están disponibles)
  const bodyCompositionData = biometricData ? [
    { name: 'Músculo', value: parseFloat(biometricData.muscleMass) || 58.2, color: '#3b82f6' },
    { name: 'Grasa', value: parseFloat(biometricData.bodyFat) || 12.3, color: '#ef4444' },
    { name: 'Agua', value: parseFloat(biometricData.waterPercentage) || 58.5, color: '#06b6d4' },
    { name: 'Hueso', value: parseFloat(biometricData.boneDensity) || 2.8, color: '#8b5cf6' },
    { name: 'Otros', value: 8.2, color: '#6b7280' },
  ] : [
    { name: 'Músculo', value: 58.2, color: '#3b82f6' },
    { name: 'Grasa', value: 12.3, color: '#ef4444' },
    { name: 'Agua', value: 58.5, color: '#06b6d4' },
    { name: 'Hueso', value: 2.8, color: '#8b5cf6' },
    { name: 'Otros', value: 8.2, color: '#6b7280' },
  ];

  // Usar datos reales si están disponibles, sino usar datos por defecto
  const defaultData = getDefaultBiometricData();
  const currentData = biometricData ? {
    weight: parseFloat(biometricData.weight) || 72.5,
    bodyFat: parseFloat(biometricData.bodyFat) || 12.3,
    muscleMass: parseFloat(biometricData.muscleMass) || 58.2,
    restingHR: parseInt(biometricData.restingHeartRate) || 58,
    maxHR: parseInt(biometricData.maxHeartRate) || 185,
    vo2Max: parseFloat(biometricData.vo2Max) || 52.3,
    sleepScore: parseInt(biometricData.sleepScore) || 87,
  } : defaultData.current;

  const stats = [
    { label: 'Peso Actual', value: `${currentData.weight || 72.5} kg`, icon: Weight, color: 'bg-blue-500', change: '-0.7 kg esta semana' },
    { label: 'Grasa Corporal', value: `${currentData.bodyFat || 12.3}%`, icon: Target, color: 'bg-red-500', change: '-0.5% esta semana' },
    { label: 'Masa Muscular', value: `${currentData.muscleMass || 58.2} kg`, icon: Zap, color: 'bg-green-500', change: '+0.4 kg esta semana' },
    { label: 'FC en Reposo', value: `${currentData.restingHR || 58} bpm`, icon: Heart, color: 'bg-purple-500', change: '-2 bpm vs promedio' },
    { label: 'VO2 Máximo', value: `${currentData.vo2Max || 52.3}`, icon: TrendingUp, color: 'bg-orange-500', change: '+1.2 vs mes anterior' },
    { label: 'Puntuación de Sueño', value: `${currentData.sleepScore || 87}/100`, icon: Moon, color: 'bg-indigo-500', change: '+5 vs semana anterior' },
  ];

  const TabButton = ({ id, label, active, onClick }) => (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg transition-colors ${
        active ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
      }`}
    >
      {label}
    </button>
  );

  const MetricCard = ({ title, value, unit, icon: Icon, color, trend }) => (
    <div
      className="bg-gray-900 rounded-xl p-6 border border-gray-800 hover:border-gray-700 transition-colors"
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`${color} p-3 rounded-lg`}>
          <Icon size={24} className="text-white" />
        </div>
        {trend && (
          <span className={`text-sm font-semibold ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {trend > 0 ? '+' : ''}{trend}
          </span>
        )}
      </div>
      <p className="text-gray-400 text-sm mb-1">{title}</p>
      <p className="text-3xl font-bold mb-2">{value}</p>
      {unit && <p className="text-gray-400 text-sm">{unit}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Biometría</h1>
            <p className="text-gray-400 mt-1">
              {isCT() ? 'Monitorea la salud y rendimiento de los deportistas' : 'Monitorea tu salud y rendimiento físico'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {isCT() && (
              <select
                value={selectedAthlete}
                onChange={(e) => setSelectedAthlete(e.target.value)}
                className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white"
              >
                <option value="all">Todos los deportistas</option>
                {athletes.map(athlete => (
                  <option key={athlete.id} value={athlete.id}>
                    {athlete.name}
                  </option>
                ))}
              </select>
            )}
            <button 
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Plus size={20} />
              Agregar Medición
            </button>
          </div>
        </div>

        {/* Device Connection Component */}
        <DeviceConnection 
          athleteId={athleteId} 
          onSyncComplete={loadBiometricData}
        />

        {/* Info del deportista seleccionado */}
        {isCT() && selectedAthlete !== 'all' && (
          <div className="bg-blue-600/20 border border-blue-500 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Users className="text-blue-400" size={24} />
              <div>
                <h3 className="font-semibold text-blue-400">
                  {athletes.find(a => a.id === parseInt(selectedAthlete))?.name}
                </h3>
                <p className="text-sm text-gray-400">
                  {athletes.find(a => a.id === parseInt(selectedAthlete))?.position} • N° {athletes.find(a => a.id === parseInt(selectedAthlete))?.number}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <div className="flex gap-2">
            <TabButton id="overview" label="Resumen" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
            <TabButton id="weight" label="Peso y Composición" active={activeTab === 'weight'} onClick={() => setActiveTab('weight')} />
            <TabButton id="heart" label="Frecuencia Cardíaca" active={activeTab === 'heart'} onClick={() => setActiveTab('heart')} />
            <TabButton id="sleep" label="Sueño" active={activeTab === 'sleep'} onClick={() => setActiveTab('sleep')} />
            <TabButton id="phone" label="Uso de Celular" active={activeTab === 'phone'} onClick={() => setActiveTab('phone')} />
            <TabButton id="hormonal" label="Ciclo Hormonal" active={activeTab === 'hormonal'} onClick={() => setActiveTab('hormonal')} />
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {stats.map((stat, idx) => (
                <MetricCard
                  key={idx}
                  title={stat.label}
                  value={stat.value}
                  icon={stat.icon}
                  color={stat.color}
                  trend={stat.change}
                />
              ))}
            </div>

            {/* Body Composition Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                <h3 className="text-xl font-bold mb-6">Composición Corporal</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={bodyCompositionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {bodyCompositionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                <h3 className="text-xl font-bold mb-6">Zonas de Frecuencia Cardíaca</h3>
                <div className="space-y-4">
                  {(() => {
                    const defaultData = getDefaultBiometricData();
                    const heartRateZones = activityData.length > 0 && activityData[0]?.activityData?.heartRateZones
                      ? [
                          { zone: 'Zona 1 (Recuperación)', range: '50-60%', time: activityData[0].activityData.heartRateZones.zone1, color: '#10b981' },
                          { zone: 'Zona 2 (Aeróbica)', range: '60-70%', time: activityData[0].activityData.heartRateZones.zone2, color: '#3b82f6' },
                          { zone: 'Zona 3 (Tempo)', range: '70-80%', time: activityData[0].activityData.heartRateZones.zone3, color: '#f59e0b' },
                          { zone: 'Zona 4 (Umbral)', range: '80-90%', time: activityData[0].activityData.heartRateZones.zone4, color: '#ef4444' },
                          { zone: 'Zona 5 (Neuromuscular)', range: '90-100%', time: activityData[0].activityData.heartRateZones.zone5, color: '#991b1b' },
                        ]
                      : defaultData.heartRateZones;
                    return heartRateZones.map((zone, idx) => (
                      <div key={idx}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">{zone.zone}</span>
                          <span className="text-sm text-gray-400">{zone.range}</span>
                        </div>
                        <div className="w-full bg-gray-800 rounded-full h-3">
                          <div 
                            className="h-3 rounded-full"
                            style={{ 
                              width: `${(zone.time / 300) * 100}%`,
                              backgroundColor: zone.color 
                            }}
                          />
                        </div>
                        <p className="text-xs text-gray-400 mt-1">{zone.time} minutos</p>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Weight Tab */}
        {activeTab === 'weight' && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                <h3 className="text-xl font-bold mb-6">Evolución del Peso</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={getDefaultBiometricData().trends.weight}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="date" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                <h3 className="text-xl font-bold mb-6">Grasa Corporal vs Masa Muscular</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={getDefaultBiometricData().trends.bodyFat}>
                    <defs>
                      <linearGradient id="colorBodyFat" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorMuscle" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="date" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Legend />
                    <Area type="monotone" dataKey="value" stroke="#ef4444" fillOpacity={1} fill="url(#colorBodyFat)" name="Grasa Corporal %" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

        {/* Heart Rate Tab */}
        {activeTab === 'heart' && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                <h3 className="text-xl font-bold mb-6">Frecuencia Cardíaca Semanal</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={getDefaultBiometricData().weeklyHR}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="day" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="resting" stroke="#10b981" strokeWidth={2} name="FC Reposo" />
                    <Line type="monotone" dataKey="max" stroke="#ef4444" strokeWidth={2} name="FC Máxima" />
                    <Line type="monotone" dataKey="avg" stroke="#3b82f6" strokeWidth={2} name="FC Promedio" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                <h3 className="text-xl font-bold mb-6">Métricas Cardíacas</h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Heart className="text-red-500" size={24} />
                      <div>
                        <p className="font-semibold">FC en Reposo</p>
                        <p className="text-sm text-gray-400">Promedio de 7 días</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">{currentData.restingHR || 58} bpm</p>
                      <p className="text-sm text-green-400">Excelente</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Zap className="text-orange-500" size={24} />
                      <div>
                        <p className="font-semibold">FC Máxima</p>
                        <p className="text-sm text-gray-400">Estimada por edad</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">{currentData.maxHR || 185} bpm</p>
                      <p className="text-sm text-blue-400">220 - edad</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="text-purple-500" size={24} />
                      <div>
                        <p className="font-semibold">VO2 Máximo</p>
                        <p className="text-sm text-gray-400">Capacidad aeróbica</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">{currentData.vo2Max || 52.3}</p>
                      <p className="text-sm text-green-400">Muy bueno</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Sleep Tab */}
        {activeTab === 'sleep' && (
          <>
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                  <p className="text-gray-400">Cargando datos de sueño...</p>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                    <h3 className="text-xl font-bold mb-6">Calidad del Sueño</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={sleepData.length > 0 ? sleepData.map((data, idx) => ({
                        day: new Date(data.recordedAt).toLocaleDateString('es-ES', { weekday: 'short' }),
                        deep: data.sleepData?.deepSleep ? data.sleepData.deepSleep / 60 : 0,
                        light: data.sleepData?.lightSleep ? data.sleepData.lightSleep / 60 : 0,
                        rem: data.sleepData?.remSleep ? data.sleepData.remSleep / 60 : 0,
                        awake: data.sleepData?.awakeTime ? data.sleepData.awakeTime / 60 : 0,
                        score: data.sleepScore || 0,
                      })) : getDefaultBiometricData().sleepData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="day" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                          labelStyle={{ color: '#fff' }}
                        />
                        <Legend />
                        <Bar dataKey="deep" stackId="a" fill="#3b82f6" name="Sueño Profundo (h)" />
                        <Bar dataKey="light" stackId="a" fill="#06b6d4" name="Sueño Ligero (h)" />
                        <Bar dataKey="rem" stackId="a" fill="#8b5cf6" name="REM (h)" />
                        <Bar dataKey="awake" stackId="a" fill="#ef4444" name="Despierto (h)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                    <h3 className="text-xl font-bold mb-6">Puntuación de Sueño</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={sleepData.length > 0 ? sleepData.map((data, idx) => ({
                        day: new Date(data.recordedAt).toLocaleDateString('es-ES', { weekday: 'short' }),
                        score: data.sleepScore || 0,
                      })) : getDefaultBiometricData().sleepData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="day" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                          labelStyle={{ color: '#fff' }}
                        />
                        <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: '#8b5cf6', r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold mb-6">Resumen de Sueño</h3>
                  {sleepData.length > 0 && sleepData[0]?.sleepData ? (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="bg-gray-800 rounded-lg p-4">
                        <div className="flex items-center gap-2 text-gray-400 mb-2">
                          <Moon size={18} />
                          <span className="text-sm">Tiempo Total</span>
                        </div>
                        <p className="text-2xl font-bold">
                          {Math.floor(sleepData[0].sleepData.totalSleepTime / 60)}h {sleepData[0].sleepData.totalSleepTime % 60}m
                        </p>
                        <p className="text-sm text-green-400">Última noche</p>
                      </div>
                      <div className="bg-gray-800 rounded-lg p-4">
                        <div className="flex items-center gap-2 text-gray-400 mb-2">
                          <Activity size={18} />
                          <span className="text-sm">Eficiencia</span>
                        </div>
                        <p className="text-2xl font-bold">{sleepData[0].sleepData.sleepEfficiency.toFixed(0)}%</p>
                        <p className="text-sm text-green-400">Excelente</p>
                      </div>
                      <div className="bg-gray-800 rounded-lg p-4">
                        <div className="flex items-center gap-2 text-gray-400 mb-2">
                          <Clock size={18} />
                          <span className="text-sm">Sueño Profundo</span>
                        </div>
                        <p className="text-2xl font-bold">
                          {Math.floor(sleepData[0].sleepData.deepSleep / 60)}h {sleepData[0].sleepData.deepSleep % 60}m
                        </p>
                        <p className="text-sm text-gray-400">Última noche</p>
                      </div>
                      <div className="bg-gray-800 rounded-lg p-4">
                        <div className="flex items-center gap-2 text-gray-400 mb-2">
                          <Sun size={18} />
                          <span className="text-sm">Latencia</span>
                        </div>
                        <p className="text-2xl font-bold">{sleepData[0].sleepData.latency} min</p>
                        <p className="text-sm text-green-400">Muy bueno</p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-400">
                      <p>No hay datos de sueño disponibles. Conecta un dispositivo para sincronizar datos.</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}

        {/* Phone Usage Tab */}
        {activeTab === 'phone' && (
          <>
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                  <p className="text-gray-400">Cargando datos de uso de celular...</p>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-blue-500 p-3 rounded-lg">
                        <Clock className="text-white" size={24} />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Tiempo Promedio Diario</p>
                        <p className="text-2xl font-bold">
                          {phoneData.length > 0 
                            ? (phoneData.reduce((sum, d) => sum + (d.phoneUsage?.screenTime || 0), 0) / phoneData.length / 60).toFixed(1)
                            : (getDefaultBiometricData().phoneUsage.reduce((sum, d) => sum + d.hours, 0) / 7).toFixed(1)
                          }h
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-purple-500 p-3 rounded-lg">
                        <Activity className="text-white" size={24} />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Desbloqueos Promedio</p>
                        <p className="text-2xl font-bold">
                          {phoneData.length > 0
                            ? Math.round(phoneData.reduce((sum, d) => sum + (d.phoneUsage?.pickups || 0), 0) / phoneData.length)
                            : Math.round(getDefaultBiometricData().phoneUsage.reduce((sum, d) => sum + d.pickups, 0) / 7)
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-orange-500 p-3 rounded-lg">
                        <Bell className="text-white" size={24} />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Notificaciones Diarias</p>
                        <p className="text-2xl font-bold">
                          {phoneData.length > 0
                            ? Math.round(phoneData.reduce((sum, d) => sum + (d.phoneUsage?.notifications || 0), 0) / phoneData.length)
                            : Math.round(getDefaultBiometricData().phoneUsage.reduce((sum, d) => sum + d.notifications, 0) / 7)
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                    <h3 className="text-xl font-bold mb-6">Tiempo de Uso Semanal</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={phoneData.length > 0 ? phoneData.map((data, idx) => ({
                        day: new Date(data.recordedAt).toLocaleDateString('es-ES', { weekday: 'short' }),
                        hours: data.phoneUsage?.screenTime ? data.phoneUsage.screenTime / 60 : 0,
                      })) : getDefaultBiometricData().phoneUsage}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="day" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                          labelStyle={{ color: '#fff' }}
                          formatter={(value) => [`${value.toFixed(1)}h`, 'Tiempo']}
                        />
                        <Bar dataKey="hours" fill="#3b82f6" name="Horas" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                    <h3 className="text-xl font-bold mb-6">Desbloqueos y Notificaciones</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={phoneData.length > 0 ? phoneData.map((data, idx) => ({
                        day: new Date(data.recordedAt).toLocaleDateString('es-ES', { weekday: 'short' }),
                        pickups: data.phoneUsage?.pickups || 0,
                        notifications: data.phoneUsage?.notifications || 0,
                      })) : getDefaultBiometricData().phoneUsage}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="day" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                          labelStyle={{ color: '#fff' }}
                        />
                        <Legend />
                        <Line type="monotone" dataKey="pickups" stroke="#8b5cf6" strokeWidth={2} name="Desbloqueos" />
                        <Line type="monotone" dataKey="notifications" stroke="#f59e0b" strokeWidth={2} name="Notificaciones" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 mt-6">
                  <h3 className="text-xl font-bold mb-6">Distribución de Uso por Aplicación</h3>
                  {phoneData.length > 0 && phoneData[0]?.phoneUsage?.appUsage ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {Object.entries(phoneData[0].phoneUsage.appUsage).slice(0, 8).map(([app, minutes]) => (
                        <div key={app} className="bg-gray-800 rounded-lg p-4">
                          <p className="text-sm text-gray-400 mb-2">{app}</p>
                          <p className="text-xl font-bold">{Math.floor(minutes / 60)}h {minutes % 60}m</p>
                          <p className="text-xs text-gray-500 mt-1">Hoy</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-400">
                      <Smartphone size={48} className="mx-auto mb-4 opacity-50" />
                      <p>No hay datos de uso de aplicaciones disponibles.</p>
                      <p className="text-sm mt-2">Conecta tu dispositivo para sincronizar datos de uso de celular.</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}

        {/* Hormonal Cycle Tab */}
        {activeTab === 'hormonal' && (
          <>
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                  <p className="text-gray-400">Cargando datos de ciclo hormonal...</p>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                  <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-pink-500 p-3 rounded-lg">
                        <Calendar className="text-white" size={24} />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Día del Ciclo</p>
                        <p className="text-2xl font-bold">
                          {hormonalData.length > 0 && hormonalData[0]?.cycleDay
                            ? hormonalData[0].cycleDay
                            : 'N/A'
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-purple-500 p-3 rounded-lg">
                        <TrendingUp className="text-white" size={24} />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Fase Actual</p>
                        <p className="text-lg font-bold">
                          {hormonalData.length > 0 && hormonalData[0]?.phase
                            ? hormonalData[0].phase
                            : 'No disponible'
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-blue-500 p-3 rounded-lg">
                        <Activity className="text-white" size={24} />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Estradiol (pg/mL)</p>
                        <p className="text-2xl font-bold">
                          {hormonalData.length > 0 && hormonalData[0]?.estrogen
                            ? hormonalData[0].estrogen
                            : 'N/A'
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-orange-500 p-3 rounded-lg">
                        <Zap className="text-white" size={24} />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Progesterona (ng/mL)</p>
                        <p className="text-2xl font-bold">
                          {hormonalData.length > 0 && hormonalData[0]?.progesterone
                            ? hormonalData[0].progesterone
                            : 'N/A'
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                    <h3 className="text-xl font-bold mb-6">Niveles Hormonales del Ciclo</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={hormonalData.length > 0 ? hormonalData.map((data, idx) => ({
                        day: data.cycleDay || idx + 1,
                        estrogen: data.estrogen || 0,
                        progesterone: data.progesterone || 0,
                        phase: data.phase || 'N/A',
                      })) : getDefaultBiometricData().hormonalCycle}>
                        <defs>
                          <linearGradient id="colorEstrogen" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorProgesterone" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="day" stroke="#9ca3af" label={{ value: 'Día del Ciclo', position: 'insideBottom', offset: -5, style: { fill: '#9ca3af' } }} />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                          labelStyle={{ color: '#fff' }}
                          formatter={(value, name) => {
                            if (name === 'estrogen') return [`${value} pg/mL`, 'Estradiol'];
                            if (name === 'progesterone') return [`${value} ng/mL`, 'Progesterona'];
                            return value;
                          }}
                        />
                        <Legend />
                        <Area type="monotone" dataKey="estrogen" stroke="#3b82f6" fillOpacity={1} fill="url(#colorEstrogen)" name="Estradiol" />
                        <Area type="monotone" dataKey="progesterone" stroke="#f59e0b" fillOpacity={1} fill="url(#colorProgesterone)" name="Progesterona" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                    <h3 className="text-xl font-bold mb-6">Temperatura Basal Corporal</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={hormonalData.length > 0 ? hormonalData.map((data, idx) => ({
                        day: data.cycleDay || idx + 1,
                        temperature: data.temperature || 0,
                        phase: data.phase || 'N/A',
                      })) : getDefaultBiometricData().hormonalCycle}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="day" stroke="#9ca3af" label={{ value: 'Día del Ciclo', position: 'insideBottom', offset: -5, style: { fill: '#9ca3af' } }} />
                        <YAxis stroke="#9ca3af" label={{ value: 'Temperatura (°C)', angle: -90, position: 'insideLeft', style: { fill: '#9ca3af' } }} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                          labelStyle={{ color: '#fff' }}
                          formatter={(value) => [`${value}°C`, 'Temperatura']}
                        />
                        <Line type="monotone" dataKey="temperature" stroke="#ef4444" strokeWidth={3} dot={{ fill: '#ef4444', r: 4 }} name="Temperatura Basal" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 mt-6">
                  <h3 className="text-xl font-bold mb-6">Fases del Ciclo Menstrual</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[
                      { name: 'Menstruación', days: '1-5', color: 'bg-red-500/20 border-red-500', description: 'Inicio del ciclo' },
                      { name: 'Folicular', days: '6-13', color: 'bg-blue-500/20 border-blue-500', description: 'Desarrollo del folículo' },
                      { name: 'Ovulación', days: '14-16', color: 'bg-green-500/20 border-green-500', description: 'Liberación del óvulo' },
                      { name: 'Lútea', days: '17-28', color: 'bg-purple-500/20 border-purple-500', description: 'Preparación del útero' },
                    ].map((phase, idx) => (
                      <div key={idx} className={`${phase.color} border rounded-lg p-4`}>
                        <h4 className="font-bold text-lg mb-2">{phase.name}</h4>
                        <p className="text-sm text-gray-300 mb-1">Días: {phase.days}</p>
                        <p className="text-xs text-gray-400">{phase.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </>
        )}

      </div>

      {/* Add Measurement Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowAddModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-2xl w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <h3 className="text-2xl font-bold">Agregar Medición Biométrica</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Peso (kg)</label>
                  <input type="number" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Grasa Corporal (%)</label>
                  <input type="number" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Masa Muscular (kg)</label>
                  <input type="number" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">FC en Reposo (bpm)</label>
                  <input type="number" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2" />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg transition-colors font-semibold">
                  Guardar Medición
                </button>
                <button 
                  onClick={() => setShowAddModal(false)}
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

export default Biometria;
