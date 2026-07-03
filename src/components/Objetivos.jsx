import React, { useState, useEffect } from 'react';
import { Target, Trophy, Calendar, TrendingUp, Plus, Edit, Trash2, CheckCircle, Clock, Award, Zap, Heart, MapPin, Flame, Star, ChevronRight, X } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Objetivos = ({ addGoalTrigger }) => {
  const [activeTab, setActiveTab] = useState('activos');
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    if (addGoalTrigger > 0) {
      setShowAddModal(true);
    }
  }, [addGoalTrigger]);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showUpdateProgressModal, setShowUpdateProgressModal] = useState(false);

  // Estado del formulario para nuevo objetivo
  const [newGoal, setNewGoal] = useState({
    title: '',
    type: 'distance',
    target: '',
    deadline: '',
    priority: 'media',
    description: '',
    unit: 'km'
  });

  // Estado para actualizar progreso
  const [progressUpdate, setProgressUpdate] = useState('');

  // Datos de objetivos
  const [goals, setGoals] = useState([
    {
      id: 1,
      title: 'Correr 1000 km en 2025',
      type: 'distance',
      target: 1000,
      current: 842,
      unit: 'km',
      deadline: '2025-12-31',
      priority: 'alta',
      status: 'activo',
      progress: 84.2,
      icon: MapPin,
      color: 'bg-blue-500',
      description: 'Objetivo anual de kilometraje total',
      milestones: [
        { target: 250, achieved: true, date: '2025-03-31' },
        { target: 500, achieved: true, date: '2025-06-30' },
        { target: 750, achieved: true, date: '2025-09-30' },
        { target: 1000, achieved: false, date: '2025-12-31' }
      ],
      weeklyTarget: 25,
      weeklyProgress: 28
    },
    {
      id: 2,
      title: 'Quemar 50,000 calorías',
      type: 'calories',
      target: 50000,
      current: 32450,
      unit: 'cal',
      deadline: '2025-12-31',
      priority: 'media',
      status: 'activo',
      progress: 64.9,
      icon: Flame,
      color: 'bg-orange-500',
      description: 'Meta anual de quema de calorías',
      weeklyTarget: 1000,
      weeklyProgress: 850
    },
    {
      id: 3,
      title: 'Entrenar 150 días',
      type: 'frequency',
      target: 150,
      current: 124,
      unit: 'días',
      deadline: '2025-12-31',
      priority: 'alta',
      status: 'activo',
      progress: 82.7,
      icon: Calendar,
      color: 'bg-green-500',
      description: 'Consistencia en entrenamientos',
      weeklyTarget: 4,
      weeklyProgress: 4.2
    },
    {
      id: 4,
      title: 'Bajar 5 kg',
      type: 'weight',
      target: 5,
      current: 3.2,
      unit: 'kg',
      deadline: '2025-06-30',
      priority: 'alta',
      status: 'activo',
      progress: 64.0,
      icon: TrendingUp,
      color: 'bg-purple-500',
      description: 'Reducción de peso objetivo',
      weeklyTarget: 0.2,
      weeklyProgress: 0.15
    },
    {
      id: 5,
      title: 'Completar 10K en 45 min',
      type: 'performance',
      target: 45,
      current: 48.5,
      unit: 'min',
      deadline: '2025-08-15',
      priority: 'media',
      status: 'activo',
      progress: 92.8,
      icon: Zap,
      color: 'bg-red-500',
      description: 'Mejora de tiempo en 10K',
      weeklyTarget: 1,
      weeklyProgress: 0.8
    },
    {
      id: 6,
      title: 'Nadar 200 km',
      type: 'distance',
      target: 200,
      current: 200,
      unit: 'km',
      deadline: '2025-11-30',
      priority: 'baja',
      status: 'completado',
      progress: 100,
      icon: Heart,
      color: 'bg-cyan-500',
      description: 'Objetivo de natación anual',
      completedDate: '2025-11-15'
    }
  ]);

  const achievements = [
    {
      id: 1,
      title: 'Primer Maratón',
      description: 'Completaste tu primer maratón',
      icon: Trophy,
      color: 'bg-yellow-500',
      date: '2025-10-15',
      points: 100
    },
    {
      id: 2,
      title: 'Consistencia de Hierro',
      description: 'Entrenaste 30 días seguidos',
      icon: Award,
      color: 'bg-blue-500',
      date: '2025-09-20',
      points: 50
    },
    {
      id: 3,
      title: 'Velocidad Relámpago',
      description: 'Mejoraste tu tiempo en 5K',
      icon: Zap,
      color: 'bg-red-500',
      date: '2025-08-10',
      points: 75
    },
    {
      id: 4,
      title: 'Nadador Incansable',
      description: 'Nadaste 100 km en un mes',
      icon: Heart,
      color: 'bg-cyan-500',
      date: '2025-07-25',
      points: 80
    }
  ];

  const goalTypes = {
    distance: { label: 'Distancia', icon: MapPin, color: 'bg-blue-500', unit: 'km' },
    calories: { label: 'Calorías', icon: Flame, color: 'bg-orange-500', unit: 'cal' },
    frequency: { label: 'Frecuencia', icon: Calendar, color: 'bg-green-500', unit: 'días' },
    weight: { label: 'Peso', icon: TrendingUp, color: 'bg-purple-500', unit: 'kg' },
    performance: { label: 'Rendimiento', icon: Zap, color: 'bg-red-500', unit: 'min' }
  };

  // Funciones para manejar objetivos
  const handleAddGoal = () => {
    if (!newGoal.title || !newGoal.target || !newGoal.deadline) {
      alert('Por favor completa todos los campos requeridos');
      return;
    }

    const goalType = goalTypes[newGoal.type];
    const newGoalObj = {
      id: goals.length + 1,
      title: newGoal.title,
      type: newGoal.type,
      target: parseFloat(newGoal.target),
      current: 0,
      unit: goalType.unit,
      deadline: newGoal.deadline,
      priority: newGoal.priority,
      status: 'activo',
      progress: 0,
      icon: goalType.icon,
      color: goalType.color,
      description: newGoal.description || 'Sin descripción',
      weeklyTarget: parseFloat(newGoal.target) / 52,
      weeklyProgress: 0,
      milestones: []
    };

    setGoals([...goals, newGoalObj]);
    setNewGoal({
      title: '',
      type: 'distance',
      target: '',
      deadline: '',
      priority: 'media',
      description: '',
      unit: 'km'
    });
    setShowAddModal(false);
  };

  const handleDeleteGoal = (goalId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este objetivo?')) {
      setGoals(goals.filter(g => g.id !== goalId));
      setShowDetailModal(false);
      setSelectedGoal(null);
    }
  };

  const handleUpdateProgress = () => {
    if (!progressUpdate || isNaN(parseFloat(progressUpdate))) {
      alert('Por favor ingresa un valor numérico válido');
      return;
    }

    const updatedGoals = goals.map(goal => {
      if (goal.id === selectedGoal.id) {
        const newCurrent = parseFloat(progressUpdate);
        const newProgress = Math.min((newCurrent / goal.target) * 100, 100);
        const isCompleted = newProgress >= 100;
        
        return {
          ...goal,
          current: newCurrent,
          progress: newProgress,
          status: isCompleted ? 'completado' : goal.status,
          completedDate: isCompleted ? new Date().toISOString().split('T')[0] : goal.completedDate
        };
      }
      return goal;
    });

    setGoals(updatedGoals);
    setSelectedGoal(updatedGoals.find(g => g.id === selectedGoal.id));
    setProgressUpdate('');
    setShowUpdateProgressModal(false);
  };

  const priorityColors = {
    alta: 'bg-red-500/20 text-red-400',
    media: 'bg-yellow-500/20 text-yellow-400',
    baja: 'bg-green-500/20 text-green-400'
  };

  const statusColors = {
    activo: 'bg-blue-500/20 text-blue-400',
    completado: 'bg-green-500/20 text-green-400',
    pausado: 'bg-gray-500/20 text-gray-400'
  };

  const filteredGoals = goals.filter(goal => {
    if (activeTab === 'activos') return goal.status === 'activo';
    if (activeTab === 'completados') return goal.status === 'completado';
    if (activeTab === 'pausados') return goal.status === 'pausado';
    return true;
  });

  const progressData = [
    { month: 'Ene', target: 83, actual: 78 },
    { month: 'Feb', target: 83, actual: 85 },
    { month: 'Mar', target: 83, actual: 90 },
    { month: 'Abr', target: 83, actual: 88 },
    { month: 'May', target: 83, actual: 92 },
    { month: 'Jun', target: 83, actual: 95 },
    { month: 'Jul', target: 83, actual: 89 },
    { month: 'Ago', target: 83, actual: 91 },
    { month: 'Sep', target: 83, actual: 94 },
    { month: 'Oct', target: 83, actual: 87 },
  ];

  const TabButton = ({ id, label, active, onClick, count }) => (
    <button
      onClick={onClick}
      className={active ? 'linear-button-primary' : 'linear-button'}
      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
    >
      {label}
      {count !== undefined && (
        <span style={{ 
          padding: '2px 8px', 
          borderRadius: '99px', 
          fontSize: '11px', 
          background: active ? 'var(--bg-overlay)' : 'var(--border)',
          color: active ? 'var(--text-primary)' : 'var(--text-muted)'
        }}>
          {count}
        </span>
      )}
    </button>
  );

  const GoalCard = ({ goal }) => {
    const IconComponent = goal.icon;
    return (
      <div 
        onClick={() => {
          setSelectedGoal(goal);
          setShowDetailModal(true);
        }}
        className="linear-card cursor-pointer"
        style={{ padding: '24px', transition: 'border-color 0.2s' }}
        onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-focus)'}
        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <IconComponent size={18} style={{ color: 'var(--text-faint)' }} />
          <div>
            <h3 className="font-semibold text-lg font-display" style={{ color: 'var(--text-primary)' }}>{goal.title}</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{goal.description}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${priorityColors[goal.priority]}`}>
            {goal.priority.toUpperCase()}
          </span>
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColors[goal.status]}`}>
            {goal.status.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>Progreso</span>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>{goal.progress.toFixed(1)}%</span>
        </div>
        <div className="w-full rounded-full h-2" style={{ background: 'var(--bg-overlay)' }}>
          <div 
            className="h-2 rounded-full"
            style={{ width: `${goal.progress}%`, background: 'var(--accent)' }}
          />
        </div>
        <div className="flex items-center justify-between mt-2">
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{goal.current} / {goal.target} {goal.unit}</span>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Meta: {goal.deadline}</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <p style={{ fontSize: '11px', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>Esta semana</p>
            <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{goal.weeklyProgress} / {goal.weeklyTarget}</p>
          </div>
        </div>
        <ChevronRight size={16} style={{ color: 'var(--text-faint)' }} />
      </div>
    </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="w-full">


        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="linear-card" style={{ padding: '24px' }}>
            <div className="flex items-center gap-2 mb-3">
              <Target size={14} style={{ color: 'var(--text-faint)' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>Objetivos Activos</span>
            </div>
            <p className="text-3xl font-bold font-display mb-2" style={{ color: 'var(--text-primary)' }}>5</p>
            <p style={{ color: 'var(--success)', fontSize: '12px' }}>+2 este mes</p>
          </div>
          <div className="linear-card" style={{ padding: '24px' }}>
            <div className="flex items-center gap-2 mb-3">
              <Trophy size={14} style={{ color: 'var(--text-faint)' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>Completados</span>
            </div>
            <p className="text-3xl font-bold font-display mb-2" style={{ color: 'var(--text-primary)' }}>12</p>
            <p style={{ color: 'var(--success)', fontSize: '12px' }}>+3 este mes</p>
          </div>
          <div className="linear-card" style={{ padding: '24px' }}>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={14} style={{ color: 'var(--text-faint)' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>Tasa de Éxito</span>
            </div>
            <p className="text-3xl font-bold font-display mb-2" style={{ color: 'var(--text-primary)' }}>85%</p>
            <p style={{ color: 'var(--success)', fontSize: '12px' }}>+5% vs anterior</p>
          </div>
          <div className="linear-card" style={{ padding: '24px' }}>
            <div className="flex items-center gap-2 mb-3">
              <Star size={14} style={{ color: 'var(--text-faint)' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>Puntos Totales</span>
            </div>
            <p className="text-3xl font-bold font-display mb-2" style={{ color: 'var(--text-primary)' }}>1,250</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>+150 esta semana</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="linear-card" style={{ padding: '24px' }}>
          <div className="flex gap-2">
            <TabButton 
              id="activos" 
              label="Activos" 
              active={activeTab === 'activos'} 
              onClick={() => setActiveTab('activos')}
              count={goals.filter(g => g.status === 'activo').length}
            />
            <TabButton 
              id="completados" 
              label="Completados" 
              active={activeTab === 'completados'} 
              onClick={() => setActiveTab('completados')}
              count={goals.filter(g => g.status === 'completado').length}
            />
            <TabButton 
              id="pausados" 
              label="Pausados" 
              active={activeTab === 'pausados'} 
              onClick={() => setActiveTab('pausados')}
              count={goals.filter(g => g.status === 'pausado').length}
            />
            <TabButton 
              id="logros" 
              label="Logros" 
              active={activeTab === 'logros'} 
              onClick={() => setActiveTab('logros')}
            />
          </div>
        </div>

        {/* Goals List */}
        {activeTab !== 'logros' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredGoals.map(goal => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
          </div>
        )}

        {/* Achievements Tab */}
        {activeTab === 'logros' && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {achievements.map(achievement => {
                const AchievementIcon = achievement.icon;
                return (
                  <div key={achievement.id} className="linear-card" style={{ padding: '24px' }}>
                    <div className="flex items-center gap-4 mb-4">
                      <div className={`${achievement.color} p-3 rounded-lg`}>
                        <AchievementIcon size={24} className="text-white" />
                      </div>
                    <div>
                      <h3 className="font-semibold text-lg">{achievement.title}</h3>
                      <p className="text-sm text-gray-400">{achievement.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Star className="text-yellow-500" size={16} />
                      <span className="text-sm font-semibold">{achievement.points} puntos</span>
                    </div>
                    <span className="text-sm text-gray-400">{achievement.date}</span>
                  </div>
                </div>
                );
              })}
            </div>

            {/* Progress Chart */}
            <div className="linear-card" style={{ padding: '24px' }}>
              <h3 className="text-xl font-bold mb-6 font-display" style={{ color: 'var(--text-primary)' }}>Progreso Mensual</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={progressData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="month" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="target" stroke="#6b7280" strokeWidth={2} strokeDasharray="5 5" name="Meta" />
                  <Line type="monotone" dataKey="actual" stroke="#3b82f6" strokeWidth={3} name="Actual" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>

      {/* Add Goal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowAddModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-2xl w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <h3 className="text-2xl font-bold">Crear Nuevo Objetivo</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Título del Objetivo</label>
                  <input 
                    type="text" 
                    value={newGoal.title}
                    onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" 
                    placeholder="Ej: Correr 500 km" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Tipo</label>
                    <select 
                      value={newGoal.type}
                      onChange={(e) => setNewGoal({...newGoal, type: e.target.value, unit: goalTypes[e.target.value].unit})}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white"
                    >
                      <option value="distance">Distancia</option>
                      <option value="calories">Calorías</option>
                      <option value="frequency">Frecuencia</option>
                      <option value="weight">Peso</option>
                      <option value="performance">Rendimiento</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Prioridad</label>
                    <select 
                      value={newGoal.priority}
                      onChange={(e) => setNewGoal({...newGoal, priority: e.target.value})}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white"
                    >
                      <option value="alta">Alta</option>
                      <option value="media">Media</option>
                      <option value="baja">Baja</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Meta</label>
                    <input 
                      type="number" 
                      value={newGoal.target}
                      onChange={(e) => setNewGoal({...newGoal, target: e.target.value})}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" 
                      placeholder="1000" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Fecha Límite</label>
                    <input 
                      type="date" 
                      value={newGoal.deadline}
                      onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Descripción</label>
                  <textarea 
                    value={newGoal.description}
                    onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 h-20 text-white" 
                    placeholder="Describe tu objetivo..."
                  ></textarea>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={handleAddGoal}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg transition-colors font-semibold"
                >
                  Crear Objetivo
                </button>
                <button 
                  onClick={() => {
                    setShowAddModal(false);
                    setNewGoal({
                      title: '',
                      type: 'distance',
                      target: '',
                      deadline: '',
                      priority: 'media',
                      description: '',
                      unit: 'km'
                    });
                  }}
                  className="px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors font-semibold"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Goal Detail Modal */}
      {showDetailModal && selectedGoal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowDetailModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-4xl w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`${selectedGoal.color} p-3 rounded-lg`}>
                    {(() => {
                      const SelectedIcon = selectedGoal.icon;
                      return <SelectedIcon size={24} className="text-white" />;
                    })()}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">{selectedGoal.title}</h3>
                    <p className="text-gray-400">{selectedGoal.description}</p>
                  </div>
                </div>
                <button onClick={() => setShowDetailModal(false)} className="text-gray-400 hover:text-white">
                  <X size={32} />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-lg font-semibold mb-4">Progreso Actual</h4>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Progreso General</span>
                        <span className="text-sm font-semibold">{selectedGoal.progress.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-800 rounded-full h-4">
                        <div 
                          className="h-4 rounded-full bg-gradient-to-r from-blue-500 to-green-500"
                          style={{ width: `${selectedGoal.progress}%` }}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gray-800 rounded-lg p-4">
                        <p className="text-sm text-gray-400">Actual</p>
                        <p className="text-2xl font-bold">{selectedGoal.current}</p>
                      </div>
                      <div className="bg-gray-800 rounded-lg p-4">
                        <p className="text-sm text-gray-400">Meta</p>
                        <p className="text-2xl font-bold">{selectedGoal.target}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-lg font-semibold mb-4">Hitos</h4>
                  <div className="space-y-3">
                    {selectedGoal.milestones && selectedGoal.milestones.length > 0 ? (
                      selectedGoal.milestones.map((milestone, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                            milestone.achieved ? 'bg-green-500' : 'bg-gray-700'
                          }`}>
                            {milestone.achieved && <CheckCircle size={16} className="text-white" />}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{milestone.target} {selectedGoal.unit}</p>
                            <p className="text-sm text-gray-400">{milestone.date}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-400 text-sm">No hay hitos definidos para este objetivo</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button 
                  onClick={() => {
                    setShowUpdateProgressModal(true);
                    setProgressUpdate(selectedGoal.current.toString());
                  }}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg transition-colors font-semibold"
                >
                  Actualizar Progreso
                </button>
                <button 
                  onClick={() => {
                    setShowEditModal(true);
                  }}
                  className="px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors font-semibold"
                >
                  Editar
                </button>
                <button 
                  onClick={() => handleDeleteGoal(selectedGoal.id)}
                  className="px-4 py-3 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition-colors font-semibold"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Update Progress Modal */}
      {showUpdateProgressModal && selectedGoal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowUpdateProgressModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-md w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <h3 className="text-2xl font-bold">Actualizar Progreso</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Progreso Actual ({selectedGoal.unit})
                  </label>
                  <input 
                    type="number" 
                    value={progressUpdate}
                    onChange={(e) => setProgressUpdate(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" 
                    placeholder={`Actual: ${selectedGoal.current}`}
                  />
                  <p className="text-sm text-gray-400 mt-2">
                    Meta: {selectedGoal.target} {selectedGoal.unit}
                  </p>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={handleUpdateProgress}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg transition-colors font-semibold"
                >
                  Actualizar
                </button>
                <button 
                  onClick={() => {
                    setShowUpdateProgressModal(false);
                    setProgressUpdate('');
                  }}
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

export default Objetivos;
