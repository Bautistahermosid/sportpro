import React, { useState } from 'react';
import { Stethoscope, AlertTriangle, FileText, Calendar as CalendarIcon, MapPin, User, Plus, Edit, Trash2, Eye, Download, Clock, Heart, Activity, Users, Upload, Image, FileIcon, X, Save, MessageSquare } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { useCalendarEvents } from '../contexts/CalendarEventsContext';

const HistorialMedico = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedInjury, setSelectedInjury] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedAthlete, setSelectedAthlete] = useState('all');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddProgressModal, setShowAddProgressModal] = useState(false);
  const [showAddMedicalRecordModal, setShowAddMedicalRecordModal] = useState(false);
  const [showDocumentsModal, setShowDocumentsModal] = useState(false);
  const [showAddVaccineModal, setShowAddVaccineModal] = useState(false);
  const [showRecordDocumentsModal, setShowRecordDocumentsModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [injuries, setInjuries] = useState([]);
  
  const { user, isCT } = useAuth();
  const { calendarEvents, updateEvents } = useCalendarEvents();

  // Lista de deportistas (solo visible para CT)
  const athletes = [
    { id: 1, name: 'Juan Pérez', position: 'Delantero', number: 9 },
    { id: 2, name: 'Carlos Rodríguez', position: 'Mediocampista', number: 8 },
    { id: 3, name: 'Miguel García', position: 'Defensor', number: 4 },
    { id: 4, name: 'Luis Martínez', position: 'Portero', number: 1 },
    { id: 5, name: 'Andrés López', position: 'Delantero', number: 7 },
  ];

  // Inicializar datos de historial médico y lesiones
  const initialInjuries = [
      {
        id: 1,
        type: 'Esguince de tobillo',
        location: 'Tobillo derecho',
        date: '2025-09-15',
        severity: 'Moderado',
        status: 'En recuperación',
        description: 'Esguince grado II durante entrenamiento de fútbol',
        treatment: 'Reposo, hielo, compresión y elevación. Fisioterapia',
        doctor: 'Dr. María González',
        followUpDate: '2025-10-15',
        progress: [
          { date: '2025-09-15', note: 'Lesión inicial. Dolor intenso, hinchazón', painLevel: 8 },
          { date: '2025-09-20', note: 'Mejora notable. Menos hinchazón', painLevel: 6 },
          { date: '2025-09-25', note: 'Puede caminar sin dolor', painLevel: 4 },
          { date: '2025-10-01', note: 'Inicio de ejercicios de rehabilitación', painLevel: 3 },
          { date: '2025-10-08', note: 'Casi sin dolor. Ejercicios avanzados', painLevel: 2 }
        ],
        restrictions: ['Sin deportes de contacto', 'Evitar correr'],
        medications: ['Ibuprofeno 400mg cada 8h', 'Pomada antiinflamatoria'],
        documents: [
          { id: 1, name: 'Radiografía tobillo.jpg', type: 'image', uploadDate: '2025-09-15', url: null },
          { id: 2, name: 'Informe médico.pdf', type: 'pdf', uploadDate: '2025-09-15', url: null }
        ]
      },
      {
        id: 2,
        type: 'Tendinitis',
        location: 'Hombro izquierdo',
        date: '2025-08-20',
        severity: 'Leve',
        status: 'Curado',
        description: 'Tendinitis del supraespinoso por sobrecarga',
        treatment: 'Reposo relativo, ejercicios de fortalecimiento',
        doctor: 'Dr. Carlos Ruiz',
        followUpDate: '2025-09-20',
        progress: [
          { date: '2025-08-20', note: 'Dolor al levantar el brazo', painLevel: 6 },
          { date: '2025-08-27', note: 'Mejora con reposo', painLevel: 4 },
          { date: '2025-09-05', note: 'Inicio de ejercicios suaves', painLevel: 3 },
          { date: '2025-09-15', note: 'Sin dolor en actividades diarias', painLevel: 1 },
          { date: '2025-09-20', note: 'Completamente recuperado', painLevel: 0 }
        ],
        restrictions: [],
        medications: ['Paracetamol según necesidad'],
        documents: []
      },
      {
        id: 3,
        type: 'Contusión muscular',
        location: 'Cuádriceps derecho',
        date: '2025-10-10',
        severity: 'Leve',
        status: 'En seguimiento',
        description: 'Golpe directo durante partido de fútbol',
        treatment: 'Hielo, masaje suave, estiramientos',
        doctor: 'Dr. Ana Martínez',
        followUpDate: '2025-10-25',
        progress: [
          { date: '2025-10-10', note: 'Hematoma visible, dolor al tocar', painLevel: 5 },
          { date: '2025-10-12', note: 'Hematoma cambiando de color', painLevel: 4 },
          { date: '2025-10-15', note: 'Dolor solo al presionar', painLevel: 2 }
        ],
        restrictions: ['Evitar ejercicios intensos de piernas'],
        medications: ['Ibuprofeno 200mg cada 12h'],
        documents: []
      },
      {
        id: 4,
        type: 'Fractura de clavícula',
        location: 'Clavícula izquierda',
        date: '2025-07-05',
        severity: 'Grave',
        status: 'Curado',
        description: 'Fractura completa por caída durante ciclismo',
        treatment: 'Inmovilización con cabestrillo, seguimiento radiológico',
        doctor: 'Dr. Roberto Silva',
        followUpDate: '2025-08-15',
        progress: [
          { date: '2025-07-05', note: 'Fractura confirmada por radiografía', painLevel: 9 },
          { date: '2025-07-15', note: 'Dolor disminuye, callo óseo visible', painLevel: 7 },
          { date: '2025-07-30', note: 'Inicio de movilización suave', painLevel: 5 },
          { date: '2025-08-15', note: 'Fractura consolidada completamente', painLevel: 1 },
          { date: '2025-08-20', note: 'Sin dolor, función completa', painLevel: 0 }
        ],
        restrictions: [],
        medications: ['Paracetamol 500mg cada 6h'],
        documents: [
          { id: 1, name: 'Radiografía clavícula inicial.jpg', type: 'image', uploadDate: '2025-07-05', url: null },
          { id: 2, name: 'Radiografía de control.jpg', type: 'image', uploadDate: '2025-08-15', url: null }
        ]
      }
    ];

  // Estados adicionales para medicalHistory
  const [medicalHistory, setMedicalHistory] = useState({
    injuries: initialInjuries,
    medicalRecords: [
      {
        id: 1,
        date: '2025-09-01',
        type: 'Revisión general',
        doctor: 'Dr. María González',
        findings: 'Estado general bueno. Presión arterial normal',
        recommendations: 'Continuar con rutina de ejercicio regular',
        documents: []
      },
      {
        id: 2,
        date: '2025-08-15',
        type: 'Análisis de sangre',
        doctor: 'Dr. Carlos Ruiz',
        findings: 'Hemograma completo normal. Colesterol en límites saludables',
        recommendations: 'Mantener dieta equilibrada',
        documents: [
          { id: 1, name: 'Resultados hemograma.pdf', type: 'pdf', uploadDate: '2025-08-15', url: null }
        ]
      },
      {
        id: 3,
        date: '2025-07-20',
        type: 'Radiografía de tórax',
        doctor: 'Dr. Ana Martínez',
        findings: 'Pulmones limpios, sin alteraciones',
        recommendations: 'Continuar con actividad física',
        documents: [
          { id: 1, name: 'Radiografía tórax.jpg', type: 'image', uploadDate: '2025-07-20', url: null }
        ]
      }
    ],
    vaccinations: [
      { name: 'COVID-19', date: '2025-01-15', nextDue: '2025-07-15', status: 'Al día' },
      { name: 'Tétanos', date: '2024-06-20', nextDue: '2029-06-20', status: 'Al día' },
      { name: 'Gripe', date: '2024-10-15', nextDue: '2025-10-15', status: 'Próxima' },
      { name: 'Hepatitis B', date: '2023-03-10', nextDue: '2028-03-10', status: 'Al día' }
    ]
  });

  // Función para calcular días desde la lesión
  const calculateDaysSince = (dateString) => {
    const injuryDate = new Date(dateString);
    const today = new Date();
    const diffTime = Math.abs(today - injuryDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Función para agregar feedback de evolución
  const handleAddProgress = (injuryId, progressData) => {
    setMedicalHistory(prev => ({
      ...prev,
      injuries: prev.injuries.map(injury =>
        injury.id === injuryId
          ? { ...injury, progress: [...injury.progress, progressData] }
          : injury
      )
    }));
  };

  // Función para actualizar el estado de una lesión
  const handleUpdateInjuryStatus = (injuryId, newStatus) => {
    setMedicalHistory(prev => ({
      ...prev,
      injuries: prev.injuries.map(injury =>
        injury.id === injuryId
          ? { ...injury, status: newStatus }
          : injury
      )
    }));
  };

  // Función para editar una lesión completa
  const handleEditInjury = (injuryId, updatedData) => {
    setMedicalHistory(prev => ({
      ...prev,
      injuries: prev.injuries.map(injury =>
        injury.id === injuryId
          ? { ...injury, ...updatedData }
          : injury
      )
    }));
  };

  // Función para agregar documentos a una lesión
  const handleAddDocument = (injuryId, document) => {
    setMedicalHistory(prev => ({
      ...prev,
      injuries: prev.injuries.map(injury =>
        injury.id === injuryId
          ? { ...injury, documents: [...(injury.documents || []), document] }
          : injury
      )
    }));
  };

  // Función para eliminar un documento
  const handleDeleteDocument = (injuryId, documentId) => {
    setMedicalHistory(prev => ({
      ...prev,
      injuries: prev.injuries.map(injury =>
        injury.id === injuryId
          ? { ...injury, documents: injury.documents.filter(doc => doc.id !== documentId) }
          : injury
      )
    }));
  };

  // Función para agregar un registro médico
  const handleAddMedicalRecord = (recordData) => {
    const newRecord = {
      id: Date.now(),
      ...recordData,
      documents: recordData.documents || []
    };
    setMedicalHistory(prev => ({
      ...prev,
      medicalRecords: [...prev.medicalRecords, newRecord]
    }));
  };

  // Función para agregar documentos a un registro médico
  const handleAddRecordDocument = (recordId, document) => {
    setMedicalHistory(prev => ({
      ...prev,
      medicalRecords: prev.medicalRecords.map(record =>
        record.id === recordId
          ? { ...record, documents: [...(record.documents || []), document] }
          : record
      )
    }));
  };

  // Función para eliminar un documento de un registro médico
  const handleDeleteRecordDocument = (recordId, documentId) => {
    setMedicalHistory(prev => ({
      ...prev,
      medicalRecords: prev.medicalRecords.map(record =>
        record.id === recordId
          ? { ...record, documents: record.documents.filter(doc => doc.id !== documentId) }
          : record
      )
    }));
  };

  // Función para agregar una vacuna
  const handleAddVaccine = (vaccineData) => {
    const newVaccine = {
      id: Date.now(),
      ...vaccineData
    };
    setMedicalHistory(prev => ({
      ...prev,
      vaccinations: [...prev.vaccinations, newVaccine]
    }));
  };

  // Función para sincronizar vacuna con el calendario
  const syncVaccineToCalendar = (vaccine) => {
    const dateKey = vaccine.nextDue;
    const newEvent = {
      id: Date.now(),
      title: `Vacuna ${vaccine.name}`,
      time: '09:00',
      duration: '30 min',
      type: 'recovery',
      intensity: 'baja',
      notes: `Aplicación de vacuna ${vaccine.name}`,
      completed: false
    };

    updateEvents({
      ...calendarEvents,
      [dateKey]: [...(calendarEvents[dateKey] || []), newEvent]
    });
  };

  // Función para sincronizar cita médica con el calendario
  const syncAppointmentToCalendar = (appointment) => {
    const dateKey = appointment.date;
    const newEvent = {
      id: Date.now(),
      title: `Cita Médica - ${appointment.doctor}`,
      time: appointment.time || '09:00',
      duration: '60 min',
      type: 'recovery',
      intensity: 'baja',
      notes: `Seguimiento de ${appointment.injuryType}. ${appointment.notes || ''}`,
      completed: false
    };

    updateEvents({
      ...calendarEvents,
      [dateKey]: [...(calendarEvents[dateKey] || []), newEvent]
    });
  };

  // Datos para gráficos
  const injuryStats = [
    { month: 'Ene', injuries: 0 },
    { month: 'Feb', injuries: 0 },
    { month: 'Mar', injuries: 0 },
    { month: 'Abr', injuries: 0 },
    { month: 'May', injuries: 0 },
    { month: 'Jun', injuries: 0 },
    { month: 'Jul', injuries: 1 },
    { month: 'Ago', injuries: 1 },
    { month: 'Sep', injuries: 1 },
    { month: 'Oct', injuries: 1 }
  ];

  const severityData = [
    { severity: 'Leve', count: 2, color: '#10b981' },
    { severity: 'Moderado', count: 1, color: '#f59e0b' },
    { severity: 'Grave', count: 1, color: '#ef4444' }
  ];

  const filteredInjuries = medicalHistory.injuries.filter(injury => {
    if (activeFilter === 'all') return true;
    return injury.status === activeFilter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Curado': return 'bg-green-500/20 text-green-400';
      case 'En recuperación': return 'bg-yellow-500/20 text-yellow-400';
      case 'En seguimiento': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'Leve': return 'text-green-400';
      case 'Moderado': return 'text-yellow-400';
      case 'Grave': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Historial Médico</h1>
            <p className="text-gray-400 mt-1">
              {isCT() ? 'Seguimiento de lesiones y registros médicos del equipo' : 'Seguimiento de lesiones y registros médicos'}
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
              className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Plus size={20} />
              Agregar Lesión
            </button>
          </div>
        </div>

        {/* Info del deportista seleccionado */}
        {isCT() && selectedAthlete !== 'all' && (
          <div className="bg-red-600/20 border border-red-500 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Users className="text-red-400" size={24} />
              <div>
                <h3 className="font-semibold text-red-400">
                  {athletes.find(a => a.id === parseInt(selectedAthlete))?.name}
                </h3>
                <p className="text-sm text-gray-400">
                  {athletes.find(a => a.id === parseInt(selectedAthlete))?.position} • N° {athletes.find(a => a.id === parseInt(selectedAthlete))?.number}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="text-red-500" size={24} />
              <h3 className="text-lg font-semibold">Lesiones Activas</h3>
            </div>
            <p className="text-3xl font-bold text-red-400">2</p>
            <p className="text-sm text-gray-400 mt-1">Requieren seguimiento</p>
          </div>
          
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <Stethoscope className="text-green-500" size={24} />
              <h3 className="text-lg font-semibold">Lesiones Curadas</h3>
            </div>
            <p className="text-3xl font-bold text-green-400">2</p>
            <p className="text-sm text-gray-400 mt-1">Este año</p>
          </div>
          
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <CalendarIcon className="text-blue-500" size={24} />
              <h3 className="text-lg font-semibold">Próxima Cita</h3>
            </div>
            <p className="text-lg font-bold text-blue-400">15 Oct</p>
            <p className="text-sm text-gray-400 mt-1">Dr. María González</p>
          </div>

          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <Activity className="text-purple-500" size={24} />
              <h3 className="text-lg font-semibold">Tiempo Promedio</h3>
            </div>
            <p className="text-lg font-bold text-purple-400">6 semanas</p>
            <p className="text-sm text-gray-400 mt-1">Recuperación</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h3 className="text-xl font-bold mb-6">Lesiones por Mes</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={injuryStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Bar dataKey="injuries" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h3 className="text-xl font-bold mb-6">Distribución por Gravedad</h3>
            <div className="space-y-4">
              {severityData.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-4 h-4 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-medium">{item.severity}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-gray-800 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full"
                        style={{ 
                          width: `${(item.count / 4) * 100}%`,
                          backgroundColor: item.color 
                        }}
                      />
                    </div>
                    <span className="text-sm font-semibold w-8">{item.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">Historial de Lesiones</h3>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                Todas
              </button>
              <button
                onClick={() => setActiveFilter('En seguimiento')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeFilter === 'En seguimiento' ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                En Seguimiento
              </button>
              <button
                onClick={() => setActiveFilter('En recuperación')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeFilter === 'En recuperación' ? 'bg-yellow-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                En Recuperación
              </button>
              <button
                onClick={() => setActiveFilter('Curado')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeFilter === 'Curado' ? 'bg-green-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                Curadas
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {filteredInjuries.map((injury) => (
              <div 
                key={injury.id}
                className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-gray-600 transition-colors cursor-pointer"
                onClick={() => {
                  setSelectedInjury(injury);
                  setShowDetailModal(true);
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${
                      injury.status === 'Curado' ? 'bg-green-500/20' : 
                      injury.status === 'En recuperación' ? 'bg-yellow-500/20' : 
                      'bg-red-500/20'
                    }`}>
                      <AlertTriangle className={`${
                        injury.status === 'Curado' ? 'text-green-400' : 
                        injury.status === 'En recuperación' ? 'text-yellow-400' : 
                        'text-red-400'
                      }`} size={20} />
                    </div>
                    <div>
                      <h4 className="font-semibold">{injury.type}</h4>
                      <p className="text-sm text-gray-400">{injury.location} • {injury.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(injury.status)}`}>
                      {injury.status}
                    </span>
                    <p className={`text-sm mt-1 ${getSeverityColor(injury.severity)}`}>{injury.severity}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Medical Records and Vaccinations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Registros Médicos</h3>
              <button
                onClick={() => setShowAddMedicalRecordModal(true)}
                className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded-lg flex items-center gap-2 transition-colors text-sm"
              >
                <Plus size={16} />
                Agregar
              </button>
            </div>
            <div className="space-y-4">
              {medicalHistory.medicalRecords.map((record) => (
                <div key={record.id} className="bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{record.type}</h4>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedRecord(record);
                          setShowRecordDocumentsModal(true);
                        }}
                        className="text-purple-400 hover:text-purple-300 text-xs flex items-center gap-1"
                        title="Ver documentos"
                      >
                        <FileText size={14} />
                        {record.documents?.length || 0}
                      </button>
                      <span className="text-sm text-gray-400">{record.date}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-300 mb-2">{record.findings}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <User size={16} />
                    <span>{record.doctor}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Vacunas</h3>
              <button
                onClick={() => setShowAddVaccineModal(true)}
                className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2 transition-colors text-sm"
              >
                <Plus size={16} />
                Agregar
              </button>
            </div>
            <div className="space-y-4">
              {medicalHistory.vaccinations.map((vaccine, idx) => (
                <div key={idx} className="bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{vaccine.name}</h4>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          syncVaccineToCalendar(vaccine);
                          alert(`Vacuna ${vaccine.name} sincronizada con el calendario para el ${vaccine.nextDue}`);
                        }}
                        className="text-green-400 hover:text-green-300 text-xs flex items-center gap-1"
                        title="Sincronizar con calendario"
                      >
                        <CalendarIcon size={14} />
                      </button>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        vaccine.status === 'Al día' ? 'bg-green-500/20 text-green-400' : 
                        vaccine.status === 'Próxima' ? 'bg-yellow-500/20 text-yellow-400' : 
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {vaccine.status}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-400 space-y-1">
                    <p>Última dosis: {vaccine.date}</p>
                    <p>Próxima: {vaccine.nextDue}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Injury Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowAddModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-2xl w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <h3 className="text-2xl font-bold">Agregar Nueva Lesión</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Tipo de Lesión</label>
                  <input type="text" placeholder="Ej: Esguince de tobillo" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Ubicación</label>
                  <input type="text" placeholder="Ej: Tobillo derecho" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Fecha de la Lesión</label>
                  <input type="date" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Gravedad</label>
                  <select className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2">
                    <option value="">Seleccionar gravedad</option>
                    <option value="Leve">Leve</option>
                    <option value="Moderado">Moderado</option>
                    <option value="Grave">Grave</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Estado</label>
                  <select className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2">
                    <option value="">Seleccionar estado</option>
                    <option value="En seguimiento">En seguimiento</option>
                    <option value="En recuperación">En recuperación</option>
                    <option value="Curado">Curado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Médico Tratante</label>
                  <input type="text" placeholder="Dr. Nombre Apellido" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2" />
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium mb-2">Descripción</label>
                <textarea 
                  placeholder="Describe la lesión y cómo ocurrió..."
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 h-20"
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium mb-2">Tratamiento</label>
                <textarea 
                  placeholder="Describe el tratamiento recomendado..."
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 h-20"
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button className="flex-1 bg-red-600 hover:bg-red-700 px-4 py-3 rounded-lg transition-colors font-semibold">
                  Guardar Lesión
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

      {/* Injury Detail Modal */}
      {showDetailModal && selectedInjury && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowDetailModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-4xl w-full border border-gray-800 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold">{selectedInjury.type}</h3>
                  <p className="text-gray-400">{selectedInjury.location} • {selectedInjury.date}</p>
                  <p className="text-sm text-blue-400 mt-1">
                    <Clock size={14} className="inline mr-1" />
                    Día {calculateDaysSince(selectedInjury.date)} de {selectedInjury.status === 'Curado' ? 'recuperación completa' : 'recuperación/seguimiento'}
                  </p>
                </div>
                <div className="flex flex-col gap-2 items-end">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(selectedInjury.status)}`}>
                    {selectedInjury.status}
                  </span>
                  <button
                    onClick={() => {
                      setShowDetailModal(false);
                      setShowEditModal(true);
                    }}
                    className="text-blue-400 hover:text-blue-300 text-sm flex items-center gap-1"
                  >
                    <Edit size={16} />
                    Editar Estado
                  </button>
                </div>
              </div>
              
              {/* Botones de acción */}
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => setShowAddProgressModal(true)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2 transition-colors text-sm"
                >
                  <MessageSquare size={16} />
                  Agregar Evolución
                </button>
                <button
                  onClick={() => setShowDocumentsModal(true)}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg flex items-center gap-2 transition-colors text-sm"
                >
                  <Upload size={16} />
                  Documentos ({selectedInjury.documents?.length || 0})
                </button>
                <button
                  onClick={() => {
                    syncAppointmentToCalendar({
                      date: selectedInjury.followUpDate,
                      doctor: selectedInjury.doctor,
                      injuryType: selectedInjury.type,
                      notes: `Seguimiento de ${selectedInjury.type}`
                    });
                    alert('Cita sincronizada con el calendario');
                  }}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg flex items-center gap-2 transition-colors text-sm"
                >
                  <CalendarIcon size={16} />
                  Sincronizar Cita
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Información básica */}
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Información General</h4>
                    <div className="bg-gray-800 rounded-lg p-4 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Gravedad:</span>
                        <span className={`font-semibold ${getSeverityColor(selectedInjury.severity)}`}>{selectedInjury.severity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Médico:</span>
                        <span className="font-semibold">{selectedInjury.doctor}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Próxima cita:</span>
                        <span className="font-semibold">{selectedInjury.followUpDate}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Descripción</h4>
                    <div className="bg-gray-800 rounded-lg p-4">
                      <p className="text-gray-300">{selectedInjury.description}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Tratamiento</h4>
                    <div className="bg-gray-800 rounded-lg p-4">
                      <p className="text-gray-300">{selectedInjury.treatment}</p>
                    </div>
                  </div>

                  {/* Restricciones */}
                  {selectedInjury.restrictions.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Restricciones</h4>
                      <div className="bg-gray-800 rounded-lg p-4">
                        <ul className="space-y-1">
                          {selectedInjury.restrictions.map((restriction, idx) => (
                            <li key={idx} className="text-gray-300 flex items-center gap-2">
                              <span className="text-red-400">•</span>
                              {restriction}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Medicamentos */}
                  <div>
                    <h4 className="font-semibold mb-2">Medicamentos</h4>
                    <div className="bg-gray-800 rounded-lg p-4">
                      <ul className="space-y-1">
                        {selectedInjury.medications.map((medication, idx) => (
                          <li key={idx} className="text-gray-300 flex items-center gap-2">
                            <span className="text-blue-400">💊</span>
                            {medication}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Evolución */}
                <div>
                  <h4 className="font-semibold mb-4">Evolución de la Lesión</h4>
                  <div className="space-y-4">
                    {selectedInjury.progress.map((entry, idx) => (
                      <div key={idx} className="bg-gray-800 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold">{entry.date}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-400">Dolor:</span>
                            <div className="flex gap-1">
                              {[...Array(10)].map((_, i) => (
                                <div
                                  key={i}
                                  className={`w-2 h-2 rounded-full ${
                                    i < entry.painLevel ? 'bg-red-500' : 'bg-gray-600'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm font-semibold">{entry.painLevel}/10</span>
                          </div>
                        </div>
                        <p className="text-gray-300 text-sm">{entry.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal para agregar evolución */}
      {showAddProgressModal && selectedInjury && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowAddProgressModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-md w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <h3 className="text-xl font-bold">Agregar Feedback de Evolución</h3>
              <p className="text-sm text-gray-400 mt-1">{selectedInjury.type}</p>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              handleAddProgress(selectedInjury.id, {
                date: formData.get('date'),
                note: formData.get('note'),
                painLevel: parseInt(formData.get('painLevel'))
              });
              setShowAddProgressModal(false);
              // Actualizar selectedInjury para reflejar los cambios
              const updatedInjury = medicalHistory.injuries.find(inj => inj.id === selectedInjury.id);
              if (updatedInjury) {
                setSelectedInjury(updatedInjury);
              }
            }}>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Fecha</label>
                  <input 
                    type="date" 
                    name="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Nivel de Dolor (0-10)</label>
                  <input 
                    type="range" 
                    name="painLevel"
                    min="0" 
                    max="10" 
                    defaultValue="5"
                    className="w-full"
                    onInput={(e) => {
                      const value = e.target.value;
                      e.target.nextElementSibling.textContent = value;
                    }}
                  />
                  <span className="text-center block text-2xl font-bold mt-2">5</span>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Notas de Evolución</label>
                  <textarea 
                    name="note"
                    placeholder="Describe cómo te sientes, mejoras o cambios..."
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 h-24"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-3 p-6 pt-0">
                <button
                  type="button"
                  onClick={() => setShowAddProgressModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal para editar estado de lesión */}
      {showEditModal && selectedInjury && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowEditModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-2xl w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <h3 className="text-xl font-bold">Editar Lesión</h3>
              <p className="text-sm text-gray-400 mt-1">{selectedInjury.type}</p>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              handleEditInjury(selectedInjury.id, {
                status: formData.get('status'),
                severity: formData.get('severity'),
                treatment: formData.get('treatment'),
                followUpDate: formData.get('followUpDate'),
                description: formData.get('description'),
              });
              // Actualizar selectedInjury
              const updatedInjury = {
                ...selectedInjury,
                status: formData.get('status'),
                severity: formData.get('severity'),
                treatment: formData.get('treatment'),
                followUpDate: formData.get('followUpDate'),
                description: formData.get('description'),
              };
              setSelectedInjury(updatedInjury);
              setShowEditModal(false);
            }}>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Estado</label>
                    <select 
                      name="status"
                      defaultValue={selectedInjury.status}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                      required
                    >
                      <option value="En seguimiento">En seguimiento</option>
                      <option value="En recuperación">En recuperación</option>
                      <option value="Curado">Curado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Gravedad</label>
                    <select 
                      name="severity"
                      defaultValue={selectedInjury.severity}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                      required
                    >
                      <option value="Leve">Leve</option>
                      <option value="Moderado">Moderado</option>
                      <option value="Grave">Grave</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Fecha Próxima Cita</label>
                  <input 
                    type="date" 
                    name="followUpDate"
                    defaultValue={selectedInjury.followUpDate}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Descripción</label>
                  <textarea 
                    name="description"
                    defaultValue={selectedInjury.description}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 h-20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Tratamiento</label>
                  <textarea 
                    name="treatment"
                    defaultValue={selectedInjury.treatment}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 h-20"
                  />
                </div>
              </div>
              <div className="flex gap-3 p-6 pt-0">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal para ver/agregar documentos */}
      {showDocumentsModal && selectedInjury && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowDocumentsModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-2xl w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold">Documentos</h3>
                  <p className="text-sm text-gray-400 mt-1">{selectedInjury.type}</p>
                </div>
                <button
                  onClick={() => setShowDocumentsModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={24} />
                </button>
              </div>
            </div>
            <div className="p-6">
              {/* Lista de documentos */}
              <div className="space-y-3 mb-4">
                {selectedInjury.documents && selectedInjury.documents.length > 0 ? (
                  selectedInjury.documents.map(doc => (
                    <div key={doc.id} className="bg-gray-800 rounded-lg p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {doc.type === 'image' ? (
                          <Image className="text-blue-400" size={24} />
                        ) : (
                          <FileIcon className="text-red-400" size={24} />
                        )}
                        <div>
                          <p className="font-medium">{doc.name}</p>
                          <p className="text-sm text-gray-400">{doc.uploadDate}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          if (window.confirm('¿Eliminar este documento?')) {
                            handleDeleteDocument(selectedInjury.id, doc.id);
                            const updated = medicalHistory.injuries.find(inj => inj.id === selectedInjury.id);
                            setSelectedInjury(updated);
                          }
                        }}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-400 py-8">No hay documentos adjuntos</p>
                )}
              </div>

              {/* Agregar nuevo documento */}
              <div className="border-t border-gray-800 pt-4">
                <label className="block text-sm font-medium mb-2">Agregar Documento</label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const newDoc = {
                        id: Date.now(),
                        name: file.name,
                        type: file.type.startsWith('image/') ? 'image' : 'pdf',
                        uploadDate: new Date().toISOString().split('T')[0],
                        url: URL.createObjectURL(file)
                      };
                      handleAddDocument(selectedInjury.id, newDoc);
                      // Actualizar selectedInjury
                      const updated = medicalHistory.injuries.find(inj => inj.id === selectedInjury.id);
                      if (updated) {
                        setSelectedInjury({
                          ...updated,
                          documents: [...(updated.documents || []), newDoc]
                        });
                      }
                      e.target.value = '';
                    }
                  }}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
                />
                <p className="text-xs text-gray-400 mt-2">Formatos aceptados: Imágenes (JPG, PNG) y PDF</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal para agregar registro médico */}
      {showAddMedicalRecordModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowAddMedicalRecordModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-md w-full border border-gray-800 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <h3 className="text-xl font-bold">Agregar Registro Médico</h3>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              
              // Obtener documentos del estado temporal si los hay
              const documents = [];
              
              handleAddMedicalRecord({
                date: formData.get('date'),
                type: formData.get('type'),
                doctor: formData.get('doctor'),
                findings: formData.get('findings'),
                recommendations: formData.get('recommendations'),
                documents: documents
              });
              setShowAddMedicalRecordModal(false);
            }}>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Fecha</label>
                  <input 
                    type="date" 
                    name="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Tipo de Registro</label>
                  <input 
                    type="text" 
                    name="type"
                    placeholder="Ej: Revisión general, Análisis de sangre"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Médico</label>
                  <input 
                    type="text" 
                    name="doctor"
                    placeholder="Dr. Nombre Apellido"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Hallazgos</label>
                  <textarea 
                    name="findings"
                    placeholder="Resultados del examen médico..."
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 h-20"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Recomendaciones</label>
                  <textarea 
                    name="recommendations"
                    placeholder="Recomendaciones del médico..."
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 h-20"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-3 p-6 pt-0">
                <button
                  type="button"
                  onClick={() => setShowAddMedicalRecordModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
                >
                  Guardar Registro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal para ver/agregar documentos en registros médicos */}
      {showRecordDocumentsModal && selectedRecord && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowRecordDocumentsModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-2xl w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold">Documentos del Registro</h3>
                  <p className="text-sm text-gray-400 mt-1">{selectedRecord.type} - {selectedRecord.date}</p>
                </div>
                <button
                  onClick={() => setShowRecordDocumentsModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={24} />
                </button>
              </div>
            </div>
            <div className="p-6">
              {/* Lista de documentos */}
              <div className="space-y-3 mb-4">
                {selectedRecord.documents && selectedRecord.documents.length > 0 ? (
                  selectedRecord.documents.map(doc => (
                    <div key={doc.id} className="bg-gray-800 rounded-lg p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {doc.type === 'image' ? (
                          <Image className="text-blue-400" size={24} />
                        ) : (
                          <FileIcon className="text-red-400" size={24} />
                        )}
                        <div>
                          <p className="font-medium">{doc.name}</p>
                          <p className="text-sm text-gray-400">{doc.uploadDate}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          if (window.confirm('¿Eliminar este documento?')) {
                            handleDeleteRecordDocument(selectedRecord.id, doc.id);
                            const updated = medicalHistory.medicalRecords.find(rec => rec.id === selectedRecord.id);
                            setSelectedRecord(updated);
                          }
                        }}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-400 py-8">No hay documentos adjuntos</p>
                )}
              </div>

              {/* Agregar nuevo documento */}
              <div className="border-t border-gray-800 pt-4">
                <label className="block text-sm font-medium mb-2">Agregar Documento</label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const newDoc = {
                        id: Date.now(),
                        name: file.name,
                        type: file.type.startsWith('image/') ? 'image' : 'pdf',
                        uploadDate: new Date().toISOString().split('T')[0],
                        url: URL.createObjectURL(file)
                      };
                      handleAddRecordDocument(selectedRecord.id, newDoc);
                      // Actualizar selectedRecord
                      const updated = medicalHistory.medicalRecords.find(rec => rec.id === selectedRecord.id);
                      if (updated) {
                        setSelectedRecord({
                          ...updated,
                          documents: [...(updated.documents || []), newDoc]
                        });
                      }
                      e.target.value = '';
                    }
                  }}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700"
                />
                <p className="text-xs text-gray-400 mt-2">Formatos aceptados: Imágenes (JPG, PNG) y PDF</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal para agregar vacuna */}
      {showAddVaccineModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowAddVaccineModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-md w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800">
              <h3 className="text-xl font-bold">Agregar Vacuna</h3>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              handleAddVaccine({
                name: formData.get('name'),
                date: formData.get('date'),
                nextDue: formData.get('nextDue'),
                status: formData.get('status')
              });
              setShowAddVaccineModal(false);
            }}>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Nombre de la Vacuna</label>
                  <input 
                    type="text" 
                    name="name"
                    placeholder="Ej: COVID-19, Gripe, Tétanos"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Fecha de Última Dosis</label>
                  <input 
                    type="date" 
                    name="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Fecha de Próxima Dosis</label>
                  <input 
                    type="date" 
                    name="nextDue"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Estado</label>
                  <select 
                    name="status"
                    defaultValue="Al día"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                    required
                  >
                    <option value="Al día">Al día</option>
                    <option value="Próxima">Próxima</option>
                    <option value="Atrasada">Atrasada</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 p-6 pt-0">
                <button
                  type="button"
                  onClick={() => setShowAddVaccineModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Save size={16} />
                  Guardar Vacuna
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistorialMedico;
