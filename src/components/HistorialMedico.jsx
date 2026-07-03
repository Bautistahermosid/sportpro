import React, { useState, useEffect } from 'react';
import { Stethoscope, AlertTriangle, FileText, Calendar as CalendarIcon, MapPin, User, Plus, Edit, Trash2, Eye, Download, Clock, Heart, Activity, Users, Upload, Image, FileIcon, X, Save, MessageSquare, Scale, Ruler, GripVertical, Layout } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { useCalendarEvents } from '../contexts/CalendarEventsContext';
import medicalHistoryService from '../services/medicalHistoryService';

const HistorialMedico = ({
  selectedAthlete: selectedAthleteProp,
  setSelectedAthlete: setSelectedAthleteProp,
  addInjuryTrigger,
  medicalWidgetConfigTrigger,
  athletes: athletesProp,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedInjury, setSelectedInjury] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  
  const [selectedAthleteInternal, setSelectedAthleteInternal] = useState('all');
  const selectedAthlete = selectedAthleteProp !== undefined ? selectedAthleteProp : selectedAthleteInternal;
  const setSelectedAthlete = setSelectedAthleteProp !== undefined ? setSelectedAthleteProp : setSelectedAthleteInternal;

  useEffect(() => {
    if (addInjuryTrigger > 0) {
      setShowAddModal(true);
    }
  }, [addInjuryTrigger]);

  useEffect(() => {
    if (medicalWidgetConfigTrigger > 0) {
      setShowWidgetConfig(true);
    }
  }, [medicalWidgetConfigTrigger]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddProgressModal, setShowAddProgressModal] = useState(false);
  const [showAddMedicalRecordModal, setShowAddMedicalRecordModal] = useState(false);
  const [showDocumentsModal, setShowDocumentsModal] = useState(false);
  const [showAddVaccineModal, setShowAddVaccineModal] = useState(false);
  const [showRecordDocumentsModal, setShowRecordDocumentsModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [injuries, setInjuries] = useState([]);

  // Estados para gestión de widgets del historial médico
  const [showWidgetConfig, setShowWidgetConfig] = useState(false);
  const [showNewWidgetModal, setShowNewWidgetModal] = useState(false);
  const [draggedWidget, setDraggedWidget] = useState(null);

  const getDefaultWidgets = () => [
    { id: 'lesiones_mes', name: 'Lesiones por Mes', type: 'bar', metric: 'lesiones_cantidad', groupBy: 'mes', visible: true, size: 'medium', order: 0 },
    { id: 'peso_evolucion', name: 'Evolución de Peso', type: 'line', metric: 'peso', groupBy: 'mes', visible: true, size: 'medium', order: 1 },
    { id: 'gravedad_dist', name: 'Distribución por Gravedad', type: 'severity', metric: 'gravedad', groupBy: 'gravedad', visible: true, size: 'medium', order: 2 },
  ];

  const [widgets, setWidgets] = useState(() => {
    const saved = localStorage.getItem('medicalWidgets');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return getDefaultWidgets();
      }
    }
    return getDefaultWidgets();
  });

  const [newWidgetConfig, setNewWidgetConfig] = useState({
    name: '',
    type: 'line',
    metric: 'dolor_promedio',
    groupBy: 'mes',
    size: 'medium'
  });
  
  const { user, isCT } = useAuth();
  const { calendarEvents, updateEvents } = useCalendarEvents();

  // Lista de deportistas (solo visible para CT)
  const athletes = athletesProp || [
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
        athleteId: 1,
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
        athleteId: 2,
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
        athleteId: 1,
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
        athleteId: 3,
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
        athleteId: 1,
        date: '2025-09-01',
        type: 'Revisión general',
        doctor: 'Dr. María González',
        findings: 'Estado general bueno. Presión arterial normal',
        recommendations: 'Continuar con rutina de ejercicio regular',
        documents: []
      },
      {
        id: 2,
        athleteId: 2,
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
        athleteId: 3,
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
      { athleteId: 1, name: 'COVID-19', date: '2025-01-15', nextDue: '2025-07-15', status: 'Al día' },
      { athleteId: 1, name: 'Tétanos', date: '2024-06-20', nextDue: '2029-06-20', status: 'Al día' },
      { athleteId: 2, name: 'Gripe', date: '2024-10-15', nextDue: '2025-10-15', status: 'Próxima' },
      { athleteId: 3, name: 'Hepatitis B', date: '2023-03-10', nextDue: '2028-03-10', status: 'Al día' }
    ]
  });

  const [isLoading, setIsLoading] = useState(false);

  // Cargar lesiones de la BDD
  useEffect(() => {
    const fetchInjuries = async () => {
      setIsLoading(true);
      try {
        const athleteId = isCT() ? (selectedAthlete === 'all' ? null : selectedAthlete) : activeAthleteId;
        const data = await medicalHistoryService.getInjuries(athleteId);
        
        const formattedInjuries = data.map(record => ({
          id: record.id,
          athleteId: record.athleteId,
          type: record.type,
          location: record.location,
          date: record.date ? record.date.substring(0, 10) : '',
          severity: record.severity,
          status: record.status,
          description: record.description,
          treatment: record.treatment,
          doctor: record.doctor,
          followUpDate: record.followUpDate ? record.followUpDate.substring(0, 10) : '',
          restrictions: Array.isArray(record.restrictions) ? record.restrictions : (JSON.parse(record.restrictions || '[]')),
          medications: Array.isArray(record.medications) ? record.medications : (JSON.parse(record.medications || '[]')),
          progress: record.progress ? record.progress.map(p => ({
            date: p.date ? p.date.substring(0, 10) : '',
            note: p.note,
            painLevel: p.painLevel
          })) : [],
          documents: record.documents || []
        }));

        setMedicalHistory(prev => ({
          ...prev,
          injuries: formattedInjuries
        }));
      } catch (error) {
        console.error('Error al cargar historial médico de la BDD:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInjuries();
  }, [selectedAthlete, selectedTeam, activeAthleteId]);

  // Función para calcular días de evolución
  const getEvolutionDays = (dateString) => {
    const injuryDate = new Date(dateString);
    const today = new Date();
    const diffTime = Math.abs(today - injuryDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Función para agregar feedback de evolución
  const handleAddProgress = async (injuryId, progressData) => {
    try {
      const payload = {
        date: progressData.date ? new Date(progressData.date).toISOString() : new Date().toISOString(),
        note: progressData.note,
        painLevel: parseInt(progressData.painLevel) || 0
      };
      
      await medicalHistoryService.addProgress(injuryId, payload);
      
      setMedicalHistory(prev => ({
        ...prev,
        injuries: prev.injuries.map(injury =>
          injury.id === injuryId
            ? { ...injury, progress: [...injury.progress, progressData] }
            : injury
        )
      }));
    } catch (error) {
      console.error('Error al guardar progreso en la BDD:', error);
    }
  };

  // Función para actualizar el estado de una lesión
  const handleUpdateInjuryStatus = async (injuryId, newStatus) => {
    try {
      await medicalHistoryService.updateInjury(injuryId, { status: newStatus });
      setMedicalHistory(prev => ({
        ...prev,
        injuries: prev.injuries.map(injury =>
          injury.id === injuryId
            ? { ...injury, status: newStatus }
            : injury
        )
      }));
    } catch (error) {
      console.error('Error al actualizar estado en la BDD:', error);
    }
  };

  // Función para editar una lesión completa
  const handleEditInjury = async (injuryId, updatedData) => {
    try {
      await medicalHistoryService.updateInjury(injuryId, {
        type: updatedData.type,
        location: updatedData.location,
        severity: updatedData.severity,
        status: updatedData.status,
        description: updatedData.description,
        treatment: updatedData.treatment,
        doctor: updatedData.doctor,
        followUpDate: updatedData.followUpDate ? new Date(updatedData.followUpDate).toISOString() : null,
      });
      
      setMedicalHistory(prev => ({
        ...prev,
        injuries: prev.injuries.map(injury =>
          injury.id === injuryId
            ? { ...injury, ...updatedData }
            : injury
        )
      }));
    } catch (error) {
      console.error('Error al actualizar lesión en la BDD:', error);
    }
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
      athleteId: recordData.athleteId ? parseInt(recordData.athleteId) : (activeAthleteId || 1),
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
      athleteId: vaccineData.athleteId ? parseInt(vaccineData.athleteId) : (activeAthleteId || 1),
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

  // Función para registrar una nueva lesión
  const handleAddInjury = async (injuryData) => {
    const athleteId = injuryData.athleteId ? parseInt(injuryData.athleteId) : (activeAthleteId || 1);
    const dateStr = injuryData.date || new Date().toISOString().split('T')[0];
    
    const payload = {
      athleteId,
      type: injuryData.type || 'Lesión no especificada',
      location: injuryData.location || 'No especificada',
      date: new Date(dateStr).toISOString(),
      severity: injuryData.severity || 'Leve',
      status: injuryData.status || 'En seguimiento',
      description: injuryData.description || '',
      treatment: injuryData.treatment || '',
      doctor: injuryData.doctor || 'Dr. No especificado',
      followUpDate: injuryData.followUpDate ? new Date(injuryData.followUpDate).toISOString() : null,
      restrictions: injuryData.restrictions ? injuryData.restrictions.split(',').map(r => r.trim()).filter(Boolean) : [],
      medications: injuryData.medications ? injuryData.medications.split(',').map(m => m.trim()).filter(Boolean) : [],
    };

    try {
      const savedInjury = await medicalHistoryService.createInjury(payload);
      
      const newInjury = {
        id: savedInjury.id,
        athleteId: savedInjury.athleteId,
        type: savedInjury.type,
        location: savedInjury.location,
        date: savedInjury.date ? savedInjury.date.substring(0, 10) : dateStr,
        severity: savedInjury.severity,
        status: savedInjury.status,
        description: savedInjury.description,
        treatment: savedInjury.treatment,
        doctor: savedInjury.doctor,
        followUpDate: savedInjury.followUpDate ? savedInjury.followUpDate.substring(0, 10) : '',
        restrictions: savedInjury.restrictions || [],
        medications: savedInjury.medications || [],
        progress: [
          { date: dateStr, note: 'Lesión registrada. Inicio de seguimiento.', painLevel: 5 }
        ],
        documents: []
      };

      setMedicalHistory(prev => ({
        ...prev,
        injuries: [newInjury, ...prev.injuries]
      }));
    } catch (error) {
      console.error('Error al registrar lesión en la BDD:', error);
    }
  };

  // Get active athlete ID based on role and selection
  const getActiveAthleteId = () => {
    if (isCT()) {
      return selectedAthlete === 'all' ? null : parseInt(selectedAthlete);
    }
    // Deportista: match by user name or default to 1
    const match = athletes.find(a => 
      (user?.firstName && a.name.toLowerCase().includes(user.firstName.toLowerCase())) ||
      (user?.name && a.name.toLowerCase().includes(user.name.toLowerCase()))
    );
    return match ? match.id : 1;
  };

  const activeAthleteId = getActiveAthleteId();

  // Datos físicos de los deportistas (peso y altura)
  const athletePhysicalData = {
    1: { height: 1.82, weightHistory: [{ date: 'Ene', peso: 78.5 }, { date: 'Feb', peso: 78.2 }, { date: 'Mar', peso: 77.9 }, { date: 'Abr', peso: 78.3 }, { date: 'May', peso: 78.0 }, { date: 'Jun', peso: 77.5 }] },
    2: { height: 1.75, weightHistory: [{ date: 'Ene', peso: 70.2 }, { date: 'Feb', peso: 70.5 }, { date: 'Mar', peso: 70.8 }, { date: 'Abr', peso: 70.4 }, { date: 'May', peso: 70.1 }, { date: 'Jun', peso: 69.8 }] },
    3: { height: 1.88, weightHistory: [{ date: 'Ene', peso: 84.1 }, { date: 'Feb', peso: 84.5 }, { date: 'Mar', peso: 85.0 }, { date: 'Abr', peso: 84.6 }, { date: 'May', peso: 84.2 }, { date: 'Jun', peso: 83.9 }] },
    4: { height: 1.91, weightHistory: [{ date: 'Ene', peso: 88.0 }, { date: 'Feb', peso: 88.3 }, { date: 'Mar', peso: 88.7 }, { date: 'Abr', peso: 88.4 }, { date: 'May', peso: 88.1 }, { date: 'Jun', peso: 87.8 }] },
    5: { height: 1.78, weightHistory: [{ date: 'Ene', peso: 73.0 }, { date: 'Feb', peso: 72.8 }, { date: 'Mar', peso: 73.2 }, { date: 'Abr', peso: 73.5 }, { date: 'May', peso: 73.1 }, { date: 'Jun', peso: 72.9 }] }
  };

  const getPhysicalData = () => {
    if (activeAthleteId && athletePhysicalData[activeAthleteId]) {
      return {
        height: `${athletePhysicalData[activeAthleteId].height.toFixed(2)} m`,
        weightHistory: athletePhysicalData[activeAthleteId].weightHistory
      };
    }
    
    // Promedio para todo el equipo
    const keys = Object.keys(athletePhysicalData);
    const avgHeight = keys.reduce((sum, key) => sum + athletePhysicalData[key].height, 0) / keys.length;
    
    const monthsList = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
    const avgWeightHistory = monthsList.map(m => {
      const weights = keys.map(key => {
        const record = athletePhysicalData[key].weightHistory.find(h => h.date === m);
        return record ? record.peso : 0;
      }).filter(w => w > 0);
      const avgWeight = weights.reduce((sum, w) => sum + w, 0) / weights.length;
      return { date: m, peso: parseFloat(avgWeight.toFixed(1)) };
    });

    return {
      height: `${avgHeight.toFixed(2)} m`,
      weightHistory: avgWeightHistory
    };
  };

  const { height: currentHeight, weightHistory: currentWeightHistory } = getPhysicalData();

  // Filtered lists
  const filteredInjuries = medicalHistory.injuries.filter(injury => {
    if (activeAthleteId !== null && injury.athleteId !== activeAthleteId) return false;
    if (activeFilter === 'all') return true;
    return injury.status === activeFilter;
  });

  const filteredRecords = medicalHistory.medicalRecords.filter(record => {
    return activeAthleteId === null || record.athleteId === activeAthleteId;
  });

  const filteredVaccinations = medicalHistory.vaccinations.filter(vaccine => {
    return activeAthleteId === null || vaccine.athleteId === activeAthleteId;
  });

  // Calculate dynamic stats
  const activeInjuries = medicalHistory.injuries.filter(injury => 
    (activeAthleteId === null || injury.athleteId === activeAthleteId) && 
    (injury.status === 'En seguimiento' || injury.status === 'En recuperación')
  );
  const activeCount = activeInjuries.length;

  const curedInjuries = medicalHistory.injuries.filter(injury => 
    (activeAthleteId === null || injury.athleteId === activeAthleteId) && 
    injury.status === 'Curado'
  );
  const curedCount = curedInjuries.length;

  const appointments = medicalHistory.injuries
    .filter(injury => (activeAthleteId === null || injury.athleteId === activeAthleteId) && injury.followUpDate)
    .sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate));
  
  const formatDateString = (str) => {
    if (!str) return 'Sin programar';
    const parts = str.split('-');
    if (parts.length === 3) {
      const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      return `${parts[2]} ${months[parseInt(parts[1]) - 1]}`;
    }
    return str;
  };

  const nextAppDateStr = appointments.length > 0 ? formatDateString(appointments[0].followUpDate) : 'Sin programar';
  const nextAppDoctor = appointments.length > 0 ? appointments[0].doctor : 'Ninguno';

  const avgRecovery = activeAthleteId ? "4 semanas" : "6 semanas";

  // Dynamic severity count
  const targetInjuriesForSeverity = medicalHistory.injuries.filter(injury => 
    activeAthleteId === null || injury.athleteId === activeAthleteId
  );
  const leveCount = targetInjuriesForSeverity.filter(i => i.severity === 'Leve').length;
  const modCount = targetInjuriesForSeverity.filter(i => i.severity === 'Moderado').length;
  const graveCount = targetInjuriesForSeverity.filter(i => i.severity === 'Grave').length;
  const totalCount = targetInjuriesForSeverity.length || 1; // avoid divide by zero

  const severityData = [
    { severity: 'Leve', count: leveCount, color: 'var(--success)' },
    { severity: 'Moderado', count: modCount, color: 'var(--warning)' },
    { severity: 'Grave', count: graveCount, color: 'var(--danger)' }
  ];

  // Dynamic injuryStats (Lesiones por Mes)
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const monthlyCounts = months.map(m => ({ month: m, injuries: 0 }));
  
  medicalHistory.injuries.forEach(injury => {
    if (activeAthleteId === null || injury.athleteId === activeAthleteId) {
      const date = new Date(injury.date);
      if (!isNaN(date)) {
        const monthIndex = date.getMonth();
        if (monthIndex >= 0 && monthIndex < 12) {
          monthlyCounts[monthIndex].injuries += 1;
        }
      }
    }
  });
  const injuryStats = monthlyCounts.slice(0, 10);

  const filteredInjuriesList = filteredInjuries;

  const getStatusColor = (status) => {
    switch (status) {
      case 'Curado': return 'bg-[var(--accent-muted)] text-[var(--accent)] border-[var(--border-focus)]';
      case 'En recuperación': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'En seguimiento': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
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

  const handleWidgetDragStart = (widget) => {
    setDraggedWidget(widget);
  };

  const handleWidgetDragOver = (e) => {
    e.preventDefault();
  };

  const handleWidgetDrop = (targetWidget) => {
    if (!draggedWidget || draggedWidget.id === targetWidget.id) {
      setDraggedWidget(null);
      return;
    }
    setWidgets(prev => {
      const draggedIndex = prev.findIndex(w => w.id === draggedWidget.id);
      const targetIndex = prev.findIndex(w => w.id === targetWidget.id);
      const reordered = [...prev];
      reordered.splice(draggedIndex, 1);
      reordered.splice(targetIndex, 0, draggedWidget);
      const updated = reordered.map((w, idx) => ({ ...w, order: idx }));
      localStorage.setItem('medicalWidgets', JSON.stringify(updated));
      return updated;
    });
    setDraggedWidget(null);
  };

  const changeWidgetSize = (id, size) => {
    setWidgets(prev => {
      const updated = prev.map(w => w.id === id ? { ...w, size } : w);
      localStorage.setItem('medicalWidgets', JSON.stringify(updated));
      return updated;
    });
  };

  const deleteWidget = (id) => {
    setWidgets(prev => {
      const updated = prev.filter(w => w.id !== id).map((w, idx) => ({ ...w, order: idx }));
      localStorage.setItem('medicalWidgets', JSON.stringify(updated));
      return updated;
    });
  };

  const toggleWidgetVisibility = (id) => {
    setWidgets(prev => {
      const updated = prev.map(w => w.id === id ? { ...w, visible: !w.visible } : w);
      localStorage.setItem('medicalWidgets', JSON.stringify(updated));
      return updated;
    });
  };

  const handleCreateWidget = (e) => {
    e.preventDefault();
    if (!newWidgetConfig.name.trim()) return;

    const newWidget = {
      id: 'custom_' + Date.now(),
      name: newWidgetConfig.name,
      type: newWidgetConfig.type,
      metric: newWidgetConfig.metric,
      groupBy: newWidgetConfig.groupBy,
      visible: true,
      size: newWidgetConfig.size,
      order: widgets.length
    };

    setWidgets(prev => {
      const updated = [...prev, newWidget];
      localStorage.setItem('medicalWidgets', JSON.stringify(updated));
      return updated;
    });

    setShowNewWidgetModal(false);
    setNewWidgetConfig({
      name: '',
      type: 'line',
      metric: 'dolor_promedio',
      groupBy: 'mes',
      size: 'medium'
    });
  };

  const widgetSizes = {
    small: { label: 'Pequeño (1/3)', gridClass: 'col-span-1' },
    medium: { label: 'Mediano (2/3)', gridClass: 'col-span-1 lg:col-span-2' },
    large: { label: 'Grande (Completo)', gridClass: 'col-span-1 lg:col-span-3' }
  };

  const getWidgetData = (widget) => {
    if (widget.id === 'lesiones_mes') return injuryStats;
    if (widget.id === 'peso_evolucion') return currentWeightHistory;
    if (widget.id === 'gravedad_dist') return severityData;

    if (widget.metric === 'dolor_promedio') {
      if (widget.groupBy === 'mes') {
        const monthsList = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        return monthsList.slice(0, 10).map(m => {
          let totalPain = 0;
          let count = 0;
          medicalHistory.injuries.forEach(injury => {
            if (activeAthleteId === null || injury.athleteId === activeAthleteId) {
              injury.progress.forEach(p => {
                const date = new Date(p.date);
                if (!isNaN(date) && monthsList[date.getMonth()] === m) {
                  totalPain += p.painLevel;
                  count++;
                }
              });
            }
          });
          return {
            name: m,
            valor: count > 0 ? parseFloat((totalPain / count).toFixed(1)) : 0
          };
        });
      } else if (widget.groupBy === 'deportista') {
        return athletes.map(a => {
          let totalPain = 0;
          let count = 0;
          medicalHistory.injuries.forEach(injury => {
            if (injury.athleteId === a.id) {
              injury.progress.forEach(p => {
                totalPain += p.painLevel;
                count++;
              });
            }
          });
          return {
            name: a.name,
            valor: count > 0 ? parseFloat((totalPain / count).toFixed(1)) : 0
          };
        });
      }
    }

    if (widget.metric === 'lesiones_cantidad') {
      if (widget.groupBy === 'deportista') {
        return athletes.map(a => {
          const count = medicalHistory.injuries.filter(i => i.athleteId === a.id).length;
          return { name: a.name, valor: count };
        });
      } else if (widget.groupBy === 'tipo') {
        const types = {};
        medicalHistory.injuries.forEach(i => {
          if (activeAthleteId === null || i.athleteId === activeAthleteId) {
            types[i.type] = (types[i.type] || 0) + 1;
          }
        });
        return Object.entries(types).map(([type, count]) => ({ name: type, valor: count }));
      }
    }

    if (widget.metric === 'tiempo_recuperacion') {
      const types = {};
      medicalHistory.injuries.forEach(i => {
        if (i.status === 'Curado' && (activeAthleteId === null || i.athleteId === activeAthleteId)) {
          const days = i.severity === 'Leve' ? 14 : i.severity === 'Moderado' ? 28 : 56;
          if (!types[i.type]) types[i.type] = [];
          types[i.type].push(days);
        }
      });
      return Object.entries(types).map(([type, list]) => ({
        name: type,
        valor: Math.round(list.reduce((s, v) => s + v, 0) / list.length)
      }));
    }

    return [];
  };

  return (
    <div className="animate-fadeIn space-y-6 text-[var(--text-primary)]">

      {/* Info del deportista seleccionado */}
      {isCT() && selectedAthlete !== 'all' && (
        <div className="bg-red-950/20 border border-red-900/40 rounded-lg p-4 animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-500/10 rounded-lg border border-red-500/20">
              <Users className="text-red-400" size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-red-400 leading-tight">
                {athletes.find(a => a.id === parseInt(selectedAthlete))?.name}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {athletes.find(a => a.id === parseInt(selectedAthlete))?.position} • N° {athletes.find(a => a.id === parseInt(selectedAthlete))?.number}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="linear-card" style={{ padding: '16px' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Altura</span>
            <Ruler className="text-blue-400" size={16} />
          </div>
          <p className="text-2xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>{currentHeight}</p>
          <p className="text-xs text-[var(--text-muted)] mt-1">{activeAthleteId ? 'Estatura registrada' : 'Promedio del equipo'}</p>
        </div>
        
        <div className="linear-card" style={{ padding: '16px' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Lesiones Curadas</span>
            <Stethoscope className="text-[var(--success)]" size={16} />
          </div>
          <p className="text-2xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>{curedCount}</p>
          <p className="text-xs text-[var(--text-muted)] mt-1">Historial acumulado</p>
        </div>
        
        <div className="linear-card" style={{ padding: '16px' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Próxima Cita</span>
            <CalendarIcon className="text-blue-400" size={16} />
          </div>
          <p className="text-lg font-bold font-display animate-fadeIn" style={{ color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{nextAppDateStr}</p>
          <p className="text-xs text-[var(--text-muted)] mt-1 truncate" title={nextAppDoctor}>{nextAppDoctor}</p>
        </div>

        <div className="linear-card" style={{ padding: '16px' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Tiempo Medio</span>
            <Activity className="text-purple-400" size={16} />
          </div>
          <p className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>{avgRecovery}</p>
          <p className="text-xs text-[var(--text-muted)] mt-1">Período de recuperación</p>
        </div>
      </div>

      {/* Charts / Widgets Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {widgets
          .filter(w => w.visible)
          .sort((a, b) => a.order - b.order)
          .map((widget) => {
            const data = getWidgetData(widget);
            const sizeClass = widgetSizes[widget.size]?.gridClass || 'col-span-1 lg:col-span-2';

            return (
              <div 
                key={widget.id} 
                className={`linear-card ${sizeClass} transition-all duration-200`} 
                style={{ padding: '20px' }}
                draggable
                onDragStart={() => handleWidgetDragStart(widget)}
                onDragOver={handleWidgetDragOver}
                onDrop={() => handleWidgetDrop(widget)}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <GripVertical size={14} className="text-[var(--text-muted)] cursor-grab" />
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">{widget.name}</h3>
                  </div>
                  {widget.id !== 'lesiones_mes' && widget.id !== 'peso_evolucion' && widget.id !== 'gravedad_dist' && (
                    <button 
                      onClick={() => deleteWidget(widget.id)}
                      className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-500/10 transition-colors"
                      title="Eliminar widget"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>

                {widget.id === 'gravedad_dist' ? (
                  <div className="space-y-4 pt-2">
                    {data.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-3.5 h-3.5 rounded-full border border-black/20" 
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="font-medium text-xs">{item.severity}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-32 bg-[var(--border)] rounded-full h-1.5 overflow-hidden">
                            <div 
                              className="h-1.5 rounded-full animate-fadeIn"
                              style={{ 
                                width: `${(item.count / totalCount) * 100}%`,
                                backgroundColor: item.color 
                              }}
                            />
                          </div>
                          <span className="text-xs font-semibold w-6 text-right">{item.count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : widget.type === 'bar' ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey={widget.id === 'lesiones_mes' ? 'month' : 'name'} stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                      <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--bg-overlay)', borderColor: 'var(--border)', borderRadius: 'var(--radius)' }}
                        labelStyle={{ color: 'var(--text-primary)', fontWeight: 'bold' }}
                        itemStyle={{ color: 'var(--accent)' }}
                      />
                      <Bar dataKey={widget.id === 'lesiones_mes' ? 'injuries' : 'valor'} fill="var(--danger)" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey={widget.id === 'peso_evolucion' ? 'date' : 'name'} stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                      <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--bg-overlay)', borderColor: 'var(--border)', borderRadius: 'var(--radius)' }}
                        labelStyle={{ color: 'var(--text-primary)', fontWeight: 'bold' }}
                        itemStyle={{ color: 'var(--accent)' }}
                      />
                      <Line type="monotone" dataKey={widget.id === 'peso_evolucion' ? 'peso' : 'valor'} stroke="var(--accent)" strokeWidth={2} dot={{ fill: 'var(--accent)', r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            );
          })}
      </div>

      {/* Injuries list with filters */}
      <div className="linear-card" style={{ padding: '20px' }}>
        <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">Historial de Lesiones</h3>
          <div className="flex gap-1 bg-[var(--bg-base)] p-1 rounded border border-[var(--border)]">
            {[
              { id: 'all', label: 'Todas' },
              { id: 'En seguimiento', label: 'En Seguimiento' },
              { id: 'En recuperación', label: 'En Recuperación' },
              { id: 'Curado', label: 'Curadas' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                  activeFilter === tab.id
                    ? 'bg-[var(--accent-muted)] text-[var(--accent)] border border-[var(--border-focus)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {filteredInjuries.map((injury) => (
            <div 
              key={injury.id}
              className="linear-card border border-[var(--border)] hover:border-[var(--border-focus)] transition-colors cursor-pointer animate-fadeIn" 
              style={{ padding: '12px 14px' }}
              onClick={() => {
                setSelectedInjury(injury);
                setShowDetailModal(true);
              }}
            >
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg border ${
                    injury.status === 'Curado' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 
                    injury.status === 'En recuperación' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' : 
                    'bg-red-500/10 border-red-500/20 text-red-400'
                  }`}>
                    <AlertTriangle size={16} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm leading-snug">{injury.type}</h4>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{injury.location} • {injury.date}</p>
                  </div>
                </div>
                <div className="text-right flex items-center gap-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusColor(injury.status)}`}>
                    {injury.status}
                  </span>
                  <p className={`text-xs font-medium w-16 text-right ${getSeverityColor(injury.severity)}`}>{injury.severity}</p>
                </div>
              </div>
            </div>
          ))}
          {filteredInjuries.length === 0 && (
            <p className="text-center text-xs text-[var(--text-muted)] py-8 animate-fadeIn">No se encontraron registros de lesiones.</p>
          )}
        </div>
      </div>

      {/* Medical Records and Vaccinations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Medical Records */}
        <div className="linear-card" style={{ padding: '20px' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">Registros Médicos</h3>
            <button
              onClick={() => setShowAddMedicalRecordModal(true)}
              className="linear-button-primary"
              style={{ padding: '4px 8px', fontSize: '11px' }}
            >
              <Plus size={12} />
              Agregar
            </button>
          </div>
          <div className="space-y-2">
            {filteredRecords.map((record) => (
              <div key={record.id} className="linear-card animate-fadeIn" style={{ padding: '12px 14px' }}>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-sm">{record.type}</h4>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        setSelectedRecord(record);
                        setShowRecordDocumentsModal(true);
                      }}
                      className="text-[var(--accent)] hover:text-white text-xs flex items-center gap-1.5 transition-colors"
                      title="Ver documentos"
                    >
                      <FileText size={12} />
                      <span className="text-[10px] font-bold">{record.documents?.length || 0}</span>
                    </button>
                    <span className="text-xs text-[var(--text-muted)]">{record.date}</span>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-3">{record.findings}</p>
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] border-t border-[var(--border)] pt-2 mt-2">
                  <User size={12} />
                  <span>{record.doctor}</span>
                </div>
              </div>
            ))}
            {filteredRecords.length === 0 && (
              <p className="text-center text-xs text-[var(--text-muted)] py-8 animate-fadeIn">No se encontraron registros médicos.</p>
            )}
          </div>
        </div>

        {/* Vaccinations */}
        <div className="linear-card" style={{ padding: '20px' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">Vacunas</h3>
            <button
              onClick={() => setShowAddVaccineModal(true)}
              className="linear-button-primary"
              style={{ padding: '4px 8px', fontSize: '11px' }}
            >
              <Plus size={12} />
              Agregar
            </button>
          </div>
          <div className="space-y-2">
            {filteredVaccinations.map((vaccine, idx) => (
              <div key={idx} className="linear-card animate-fadeIn" style={{ padding: '12px 14px' }}>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-sm">{vaccine.name}</h4>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        syncVaccineToCalendar(vaccine);
                        alert(`Vacuna ${vaccine.name} sincronizada con el calendario para el ${vaccine.nextDue}`);
                      }}
                      className="text-blue-400 hover:text-white transition-colors"
                      title="Sincronizar con calendario"
                    >
                      <CalendarIcon size={12} />
                    </button>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                      vaccine.status === 'Al día' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 
                      vaccine.status === 'Próxima' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' : 
                      'bg-red-500/10 border-red-500/20 text-red-400'
                    }`}>
                      {vaccine.status}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-[var(--text-muted)] space-y-0.5">
                  <p>Última dosis: {vaccine.date}</p>
                  <p>Próxima: {vaccine.nextDue}</p>
                </div>
              </div>
            ))}
            {filteredVaccinations.length === 0 && (
              <p className="text-center text-xs text-[var(--text-muted)] py-8 animate-fadeIn">No se encontraron vacunas registradas.</p>
            )}
          </div>
        </div>
      </div>

      {/* ─── DRAWERS (RIGHT SIDEWAYS MODALS) ────────────────────── */}

      {/* Add Injury Drawer */}
      {showAddModal && (
        <div 
          className="fixed inset-0 bg-black/40 z-[100] flex justify-end"
          onClick={() => setShowAddModal(false)}
        >
          <div 
            style={{
              width: '480px', maxWidth: '95vw', height: '100%',
              background: 'var(--bg-surface)',
              borderLeft: '1px solid var(--border)',
              boxShadow: '-4px 0 32px rgba(0,0,0,0.6)',
              display: 'flex', flexDirection: 'column',
              animation: 'slideInRight 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
              fontFamily: 'var(--font-sans)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ padding: '0 16px', height: '40px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Agregar Nueva Lesión</span>
              <button onClick={() => setShowAddModal(false)} className="btn-icon" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                <X size={13} />
              </button>
            </div>

            {/* Form content */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                handleAddInjury({
                  athleteId: formData.get('athleteId'),
                  type: formData.get('type'),
                  location: formData.get('location'),
                  date: formData.get('date'),
                  severity: formData.get('severity'),
                  status: formData.get('status'),
                  doctor: formData.get('doctor'),
                  followUpDate: formData.get('followUpDate'),
                  restrictions: formData.get('restrictions'),
                  medications: formData.get('medications'),
                  description: formData.get('description'),
                  treatment: formData.get('treatment')
                });
                setShowAddModal(false);
              }}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-base)', padding: '16px' }} className="space-y-4">
                {isCT() && (
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Deportista</label>
                    <select name="athleteId" className="w-full linear-input" defaultValue={selectedAthlete !== 'all' ? selectedAthlete : '1'} required>
                      {athletes.map(a => (
                        <option key={a.id} value={a.id}>{a.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Tipo de Lesión</label>
                    <input name="type" type="text" placeholder="Ej: Esguince" className="w-full linear-input" required />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Ubicación</label>
                    <input name="location" type="text" placeholder="Ej: Tobillo derecho" className="w-full linear-input" required />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Fecha Lesión</label>
                    <input name="date" type="date" defaultValue={new Date().toISOString().split('T')[0]} className="w-full linear-input" required />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Próxima Cita</label>
                    <input name="followUpDate" type="date" className="w-full linear-input" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Gravedad</label>
                    <select name="severity" className="w-full linear-input" required>
                      <option value="Leve">Leve</option>
                      <option value="Moderado">Moderado</option>
                      <option value="Grave">Grave</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Estado</label>
                    <select name="status" className="w-full linear-input" required>
                      <option value="En seguimiento">En seguimiento</option>
                      <option value="En recuperación">En recuperación</option>
                      <option value="Curado">Curado</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Médico Tratante</label>
                  <input name="doctor" type="text" placeholder="Dr. Nombre Apellido" className="w-full linear-input" required />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Restricciones <span className="text-[10px] lowercase text-gray-500">(Separadas por comas)</span></label>
                  <input name="restrictions" type="text" placeholder="Ej: Sin contacto, Evitar correr" className="w-full linear-input" />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Medicamentos <span className="text-[10px] lowercase text-gray-500">(Separados por comas)</span></label>
                  <input name="medications" type="text" placeholder="Ej: Ibuprofeno 400mg, Pomada" className="w-full linear-input" />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Descripción</label>
                  <textarea name="description" placeholder="Cómo ocurrió la lesión..." className="w-full linear-input h-20" required />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Tratamiento inicial</label>
                  <textarea name="treatment" placeholder="Instrucciones médicas..." className="w-full linear-input h-20" required />
                </div>
              </div>

              {/* Form Footer */}
              <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', gap: '8px' }}>
                <button type="submit" className="flex-1 linear-button-primary text-xs">Guardar Lesión</button>
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 btn-ghost text-xs">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Injury Detail Drawer */}
      {showDetailModal && selectedInjury && (
        <div 
          className="fixed inset-0 bg-black/40 z-[100] flex justify-end"
          onClick={() => setShowDetailModal(false)}
        >
          <div 
            style={{
              width: '480px', maxWidth: '95vw', height: '100%',
              background: 'var(--bg-surface)',
              borderLeft: '1px solid var(--border)',
              boxShadow: '-4px 0 32px rgba(0,0,0,0.6)',
              display: 'flex', flexDirection: 'column',
              animation: 'slideInRight 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
              fontFamily: 'var(--font-sans)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ padding: '0 16px', height: '40px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <AlertTriangle className="text-[var(--danger)]" size={16} />
                <span style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedInjury.type}
                </span>
              </div>
              <button onClick={() => setShowDetailModal(false)} className="btn-icon" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                <X size={13} />
              </button>
            </div>

            {/* Subheader con metadatos */}
            <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-overlay)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
                Inicio: {selectedInjury.date} • Día {calculateDaysSince(selectedInjury.date)} de seguimiento
              </p>
              <div style={{ display: 'flex', gap: '4px' }}>
                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(selectedInjury.status)}`}>
                  {selectedInjury.status}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                  selectedInjury.severity === 'Leve' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                  selectedInjury.severity === 'Moderado' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' :
                  'bg-red-500/10 border-red-500/20 text-red-400'
                }`}>
                  {selectedInjury.severity}
                </span>
              </div>
            </div>

            {/* Content scrollable */}
            <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-base)', padding: '16px' }} className="space-y-4">
              {/* Stats grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                {[
                  { icon: <User size={13} />, label: 'Médico', value: selectedInjury.doctor },
                  { icon: <CalendarIcon size={13} />, label: 'Próxima Cita', value: selectedInjury.followUpDate || 'Sin programar' },
                  { icon: <MapPin size={13} />, label: 'Ubicación', value: selectedInjury.location },
                  { icon: <Clock size={13} />, label: 'Fecha Inicio', value: selectedInjury.date },
                ].map(({ icon, label, value }) => (
                  <div key={label} style={{ background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px', color: 'var(--text-muted)' }}>
                      {icon}
                      <span style={{ fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
                    </div>
                    <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{value}</p>
                  </div>
                ))}
              </div>

              {/* Descripción */}
              <div className="linear-card space-y-2">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Descripción</h4>
                <p className="text-xs text-[var(--text-primary)] leading-relaxed">{selectedInjury.description}</p>
              </div>

              {/* Tratamiento */}
              <div className="linear-card space-y-2">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Tratamiento</h4>
                <p className="text-xs text-[var(--text-primary)] leading-relaxed">{selectedInjury.treatment}</p>
              </div>

              {/* Restricciones */}
              {selectedInjury.restrictions && selectedInjury.restrictions.length > 0 && (
                <div className="linear-card space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Restricciones</h4>
                  <ul className="space-y-1">
                    {selectedInjury.restrictions.map((restriction, idx) => (
                      <li key={idx} className="text-xs text-[var(--text-primary)] flex items-center gap-2">
                        <span className="text-[var(--danger)] text-base leading-none">•</span>
                        <span>{restriction}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Medicamentos */}
              {selectedInjury.medications && selectedInjury.medications.length > 0 && (
                <div className="linear-card space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Medicamentos</h4>
                  <ul className="space-y-1">
                    {selectedInjury.medications.map((medication, idx) => (
                      <li key={idx} className="text-xs text-[var(--text-primary)] flex items-center gap-2">
                        <span className="text-xs">💊</span>
                        <span>{medication}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Evolución */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Evolución de la Lesión</h4>
                <div className="space-y-2">
                  {selectedInjury.progress && selectedInjury.progress.map((entry, idx) => (
                    <div key={idx} className="linear-card" style={{ padding: '12px' }}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold">{entry.date}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-[var(--text-muted)]">Dolor:</span>
                          <div className="flex gap-0.5">
                            {[...Array(10)].map((_, i) => (
                              <div
                                key={i}
                                className={`w-1.5 h-1.5 rounded-full ${
                                  i < entry.painLevel ? 'bg-[var(--danger)]' : 'bg-[var(--border)]'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs font-bold">{entry.painLevel}/10</span>
                        </div>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed">{entry.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setShowAddProgressModal(true)}
                className="flex-1 linear-button-primary text-xs"
              >
                <MessageSquare size={13} />
                Progreso
              </button>
              <button
                onClick={() => setShowDocumentsModal(true)}
                className="btn-ghost flex-1 text-xs"
              >
                <Upload size={13} />
                Docs ({selectedInjury.documents?.length || 0})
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
                className="btn-ghost flex-1 text-xs"
              >
                <CalendarIcon size={13} />
                Sincronizar
              </button>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  setShowEditModal(true);
                }}
                className="btn-ghost text-xs"
                style={{ padding: '6px 8px' }}
              >
                <Edit size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Injury Drawer */}
      {showEditModal && selectedInjury && (
        <div 
          className="fixed inset-0 bg-black/40 z-[110] flex justify-end"
          onClick={() => setShowEditModal(false)}
        >
          <div 
            style={{
              width: '480px', maxWidth: '95vw', height: '100%',
              background: 'var(--bg-surface)',
              borderLeft: '1px solid var(--border)',
              boxShadow: '-4px 0 32px rgba(0,0,0,0.6)',
              display: 'flex', flexDirection: 'column',
              animation: 'slideInRight 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
              fontFamily: 'var(--font-sans)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ padding: '0 16px', height: '40px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Editar Lesión</span>
              <button onClick={() => setShowEditModal(false)} className="btn-icon" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                <X size={13} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const updatedData = {
                status: formData.get('status'),
                severity: formData.get('severity'),
                treatment: formData.get('treatment'),
                followUpDate: formData.get('followUpDate'),
                description: formData.get('description'),
                doctor: formData.get('doctor'),
                location: formData.get('location'),
                restrictions: formData.get('restrictions') ? formData.get('restrictions').split(',').map(r => r.trim()).filter(Boolean) : [],
                medications: formData.get('medications') ? formData.get('medications').split(',').map(m => m.trim()).filter(Boolean) : [],
              };
              handleEditInjury(selectedInjury.id, updatedData);
              setSelectedInjury({ ...selectedInjury, ...updatedData });
              setShowEditModal(false);
              setShowDetailModal(true); // Vuelve al detalle
            }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-base)', padding: '16px' }} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Estado</label>
                    <select 
                      name="status"
                      defaultValue={selectedInjury.status}
                      className="w-full linear-input"
                      required
                    >
                      <option value="En seguimiento">En seguimiento</option>
                      <option value="En recuperación">En recuperación</option>
                      <option value="Curado">Curado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Gravedad</label>
                    <select 
                      name="severity"
                      defaultValue={selectedInjury.severity}
                      className="w-full linear-input"
                      required
                    >
                      <option value="Leve">Leve</option>
                      <option value="Moderado">Moderado</option>
                      <option value="Grave">Grave</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Médico Tratante</label>
                    <input name="doctor" type="text" defaultValue={selectedInjury.doctor} className="w-full linear-input" required />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Ubicación</label>
                    <input name="location" type="text" defaultValue={selectedInjury.location} className="w-full linear-input" required />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Fecha Próxima Cita</label>
                  <input 
                    type="date" 
                    name="followUpDate"
                    defaultValue={selectedInjury.followUpDate}
                    className="w-full linear-input"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Restricciones <span className="text-[10px] lowercase text-gray-500">(Separadas por comas)</span></label>
                  <input name="restrictions" type="text" defaultValue={selectedInjury.restrictions?.join(', ')} className="w-full linear-input" />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Medicamentos <span className="text-[10px] lowercase text-gray-500">(Separados por comas)</span></label>
                  <input name="medications" type="text" defaultValue={selectedInjury.medications?.join(', ')} className="w-full linear-input" />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Descripción</label>
                  <textarea 
                    name="description"
                    defaultValue={selectedInjury.description}
                    className="w-full linear-input h-20"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Tratamiento</label>
                  <textarea 
                    name="treatment"
                    defaultValue={selectedInjury.treatment}
                    className="w-full linear-input h-20"
                  />
                </div>
              </div>

              {/* Footer */}
              <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', gap: '8px' }}>
                <button type="submit" className="flex-1 linear-button-primary text-xs">Guardar Cambios</button>
                <button type="button" onClick={() => { setShowEditModal(false); setShowDetailModal(true); }} className="flex-1 btn-ghost text-xs">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Progress Drawer */}
      {showAddProgressModal && selectedInjury && (
        <div 
          className="fixed inset-0 bg-black/40 z-[110] flex justify-end"
          onClick={() => setShowAddProgressModal(false)}
        >
          <div 
            style={{
              width: '480px', maxWidth: '95vw', height: '100%',
              background: 'var(--bg-surface)',
              borderLeft: '1px solid var(--border)',
              boxShadow: '-4px 0 32px rgba(0,0,0,0.6)',
              display: 'flex', flexDirection: 'column',
              animation: 'slideInRight 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
              fontFamily: 'var(--font-sans)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ padding: '0 16px', height: '40px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Agregar Feedback de Evolución</span>
              <button onClick={() => setShowAddProgressModal(false)} className="btn-icon" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                <X size={13} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              handleAddProgress(selectedInjury.id, {
                date: formData.get('date'),
                note: formData.get('note'),
                painLevel: parseInt(formData.get('painLevel'))
              });
              setShowAddProgressModal(false);
              const updatedInjury = medicalHistory.injuries.find(inj => inj.id === selectedInjury.id);
              if (updatedInjury) setSelectedInjury(updatedInjury);
            }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-base)', padding: '16px' }} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Fecha</label>
                  <input 
                    type="date" 
                    name="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="w-full linear-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Nivel de Dolor (0-10)</label>
                  <input 
                    type="range" 
                    name="painLevel"
                    min="0" 
                    max="10" 
                    defaultValue="5"
                    className="w-full h-8"
                    style={{ accentColor: 'var(--accent)' }}
                    onInput={(e) => {
                      const value = e.target.value;
                      e.target.nextElementSibling.textContent = value;
                    }}
                  />
                  <span className="text-center block text-2xl font-bold mt-1 text-[var(--accent)]">5</span>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Notas de Evolución</label>
                  <textarea 
                    name="note"
                    placeholder="Describe cómo te sientes, mejoras o cambios..."
                    className="w-full linear-input h-24"
                    required
                  />
                </div>
              </div>

              {/* Footer */}
              <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', gap: '8px' }}>
                <button type="submit" className="flex-1 linear-button-primary text-xs">Guardar</button>
                <button type="button" onClick={() => setShowAddProgressModal(false)} className="flex-1 btn-ghost text-xs">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Documents Drawer */}
      {showDocumentsModal && selectedInjury && (
        <div 
          className="fixed inset-0 bg-black/40 z-[110] flex justify-end"
          onClick={() => setShowDocumentsModal(false)}
        >
          <div 
            style={{
              width: '480px', maxWidth: '95vw', height: '100%',
              background: 'var(--bg-surface)',
              borderLeft: '1px solid var(--border)',
              boxShadow: '-4px 0 32px rgba(0,0,0,0.6)',
              display: 'flex', flexDirection: 'column',
              animation: 'slideInRight 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
              fontFamily: 'var(--font-sans)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ padding: '0 16px', height: '40px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Documentos Adjuntos</span>
              <button onClick={() => setShowDocumentsModal(false)} className="btn-icon" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                <X size={13} />
              </button>
            </div>

            {/* List and add form */}
            <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-base)', padding: '16px' }} className="space-y-4">
              <div className="space-y-2">
                {selectedInjury.documents && selectedInjury.documents.length > 0 ? (
                  selectedInjury.documents.map(doc => (
                    <div key={doc.id} className="linear-card flex items-center justify-between" style={{ padding: '12px' }}>
                      <div className="flex items-center gap-3">
                        {doc.type === 'image' ? (
                          <Image className="text-blue-400" size={20} />
                        ) : (
                          <FileIcon className="text-red-400" size={20} />
                        )}
                        <div>
                          <p className="font-semibold text-xs text-[var(--text-primary)]">{doc.name}</p>
                          <p className="text-[10px] text-[var(--text-muted)] mt-0.5">{doc.uploadDate}</p>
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
                        className="text-red-400 hover:text-red-300 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-xs text-[var(--text-muted)] py-8">No hay documentos adjuntos</p>
                )}
              </div>

              {/* Upload field */}
              <div className="border-t border-[var(--border)] pt-4">
                <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Agregar Documento</label>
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
                  className="w-full linear-input text-xs text-[var(--text-primary)] file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-[var(--accent)] file:text-[#0b0d0b] hover:file:opacity-90"
                />
                <p className="text-[10px] text-[var(--text-muted)] mt-2">Formatos aceptados: Imágenes (JPG, PNG) y PDF</p>
              </div>
            </div>

            {/* Footer */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0 }}>
              <button type="button" onClick={() => setShowDocumentsModal(false)} className="w-full btn-ghost text-xs">Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Medical Record Drawer */}
      {showAddMedicalRecordModal && (
        <div 
          className="fixed inset-0 bg-black/40 z-[100] flex justify-end"
          onClick={() => setShowAddMedicalRecordModal(false)}
        >
          <div 
            style={{
              width: '480px', maxWidth: '95vw', height: '100%',
              background: 'var(--bg-surface)',
              borderLeft: '1px solid var(--border)',
              boxShadow: '-4px 0 32px rgba(0,0,0,0.6)',
              display: 'flex', flexDirection: 'column',
              animation: 'slideInRight 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
              fontFamily: 'var(--font-sans)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ padding: '0 16px', height: '40px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Agregar Registro Médico</span>
              <button onClick={() => setShowAddMedicalRecordModal(false)} className="btn-icon" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                <X size={13} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              handleAddMedicalRecord({
                athleteId: formData.get('athleteId'),
                date: formData.get('date'),
                type: formData.get('type'),
                doctor: formData.get('doctor'),
                findings: formData.get('findings'),
                recommendations: formData.get('recommendations'),
                documents: []
              });
              setShowAddMedicalRecordModal(false);
            }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-base)', padding: '16px' }} className="space-y-4">
                {isCT() && (
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Deportista</label>
                    <select name="athleteId" className="w-full linear-input" defaultValue={selectedAthlete !== 'all' ? selectedAthlete : '1'} required>
                      {athletes.map(a => (
                        <option key={a.id} value={a.id}>{a.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Fecha</label>
                  <input 
                    type="date" 
                    name="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="w-full linear-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Tipo de Registro</label>
                  <input 
                    type="text" 
                    name="type"
                    placeholder="Ej: Revisión general, Análisis de sangre"
                    className="w-full linear-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Médico</label>
                  <input 
                    type="text" 
                    name="doctor"
                    placeholder="Dr. Nombre Apellido"
                    className="w-full linear-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Hallazgos</label>
                  <textarea 
                    name="findings"
                    placeholder="Resultados del examen médico..."
                    className="w-full linear-input h-20"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Recomendaciones</label>
                  <textarea 
                    name="recommendations"
                    placeholder="Recomendaciones del médico..."
                    className="w-full linear-input h-20"
                    required
                  />
                </div>
              </div>

              {/* Footer */}
              <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', gap: '8px' }}>
                <button type="submit" className="flex-1 linear-button-primary text-xs">Guardar Registro</button>
                <button type="button" onClick={() => setShowAddMedicalRecordModal(false)} className="flex-1 btn-ghost text-xs">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Documents Drawer */}
      {showRecordDocumentsModal && selectedRecord && (
        <div 
          className="fixed inset-0 bg-black/40 z-[100] flex justify-end"
          onClick={() => setShowRecordDocumentsModal(false)}
        >
          <div 
            style={{
              width: '480px', maxWidth: '95vw', height: '100%',
              background: 'var(--bg-surface)',
              borderLeft: '1px solid var(--border)',
              boxShadow: '-4px 0 32px rgba(0,0,0,0.6)',
              display: 'flex', flexDirection: 'column',
              animation: 'slideInRight 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
              fontFamily: 'var(--font-sans)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ padding: '0 16px', height: '40px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Documentos del Registro</span>
              <button onClick={() => setShowRecordDocumentsModal(false)} className="btn-icon" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                <X size={13} />
              </button>
            </div>

            {/* Form & List */}
            <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-base)', padding: '16px' }} className="space-y-4">
              <div className="space-y-2">
                {selectedRecord.documents && selectedRecord.documents.length > 0 ? (
                  selectedRecord.documents.map(doc => (
                    <div key={doc.id} className="linear-card flex items-center justify-between" style={{ padding: '12px' }}>
                      <div className="flex items-center gap-3">
                        {doc.type === 'image' ? (
                          <Image className="text-blue-400" size={20} />
                        ) : (
                          <FileIcon className="text-red-400" size={20} />
                        )}
                        <div>
                          <p className="font-semibold text-xs text-[var(--text-primary)]">{doc.name}</p>
                          <p className="text-[10px] text-[var(--text-muted)] mt-0.5">{doc.uploadDate}</p>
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
                        className="text-red-400 hover:text-red-300 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-xs text-[var(--text-muted)] py-8">No hay documentos adjuntos</p>
                )}
              </div>

              {/* Upload field */}
              <div className="border-t border-[var(--border)] pt-4">
                <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Agregar Documento</label>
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
                  className="w-full linear-input text-xs text-[var(--text-primary)] file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-[var(--accent)] file:text-[#0b0d0b] hover:file:opacity-90"
                />
                <p className="text-[10px] text-[var(--text-muted)] mt-2">Formatos aceptados: Imágenes (JPG, PNG) y PDF</p>
              </div>
            </div>

            {/* Footer */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0 }}>
              <button type="button" onClick={() => setShowRecordDocumentsModal(false)} className="w-full btn-ghost text-xs">Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Vaccine Drawer */}
      {showAddVaccineModal && (
        <div 
          className="fixed inset-0 bg-black/40 z-[100] flex justify-end"
          onClick={() => setShowAddVaccineModal(false)}
        >
          <div 
            style={{
              width: '480px', maxWidth: '95vw', height: '100%',
              background: 'var(--bg-surface)',
              borderLeft: '1px solid var(--border)',
              boxShadow: '-4px 0 32px rgba(0,0,0,0.6)',
              display: 'flex', flexDirection: 'column',
              animation: 'slideInRight 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
              fontFamily: 'var(--font-sans)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ padding: '0 16px', height: '40px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Registrar Vacuna</span>
              <button onClick={() => setShowAddVaccineModal(false)} className="btn-icon" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                <X size={13} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              handleAddVaccine({
                athleteId: formData.get('athleteId'),
                name: formData.get('name'),
                date: formData.get('date'),
                nextDue: formData.get('nextDue'),
                status: formData.get('status')
              });
              setShowAddVaccineModal(false);
            }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-base)', padding: '16px' }} className="space-y-4">
                {isCT() && (
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Deportista</label>
                    <select name="athleteId" className="w-full linear-input" defaultValue={selectedAthlete !== 'all' ? selectedAthlete : '1'} required>
                      {athletes.map(a => (
                        <option key={a.id} value={a.id}>{a.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Nombre de la Vacuna</label>
                  <input 
                    type="text" 
                    name="name"
                    placeholder="Ej: COVID-19, Influenza, Tétanos"
                    className="w-full linear-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Fecha de Última Dosis</label>
                  <input 
                    type="date" 
                    name="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="w-full linear-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Fecha de Próxima Dosis</label>
                  <input 
                    type="date" 
                    name="nextDue"
                    className="w-full linear-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Estado</label>
                  <select 
                    name="status"
                    defaultValue="Al día"
                    className="w-full linear-input"
                    required
                  >
                    <option value="Al día">Al día</option>
                    <option value="Próxima">Próxima</option>
                    <option value="Atrasada">Atrasada</option>
                  </select>
                </div>
              </div>

              {/* Footer */}
              <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', gap: '8px' }}>
                <button type="submit" className="flex-1 linear-button-primary text-xs">Guardar Vacuna</button>
                <button type="button" onClick={() => setShowAddVaccineModal(false)} className="flex-1 btn-ghost text-xs">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Personalizar Dashboard Drawer */}
      {showWidgetConfig && (
        <div 
          className="fixed inset-0 bg-black/40 z-[100] flex justify-end"
          onClick={() => setShowWidgetConfig(false)}
        >
          <div 
            style={{
              width: '480px', maxWidth: '95vw', height: '100%',
              background: 'var(--bg-surface)',
              borderLeft: '1px solid var(--border)',
              boxShadow: '-4px 0 32px rgba(0,0,0,0.6)',
              display: 'flex', flexDirection: 'column',
              animation: 'slideInRight 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
              fontFamily: 'var(--font-sans)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ padding: '0 16px', height: '40px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="flex items-center gap-2">
                <Layout size={14} className="text-[var(--text-muted)]" />
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Personalizar Dashboard Médico</span>
              </div>
              <button onClick={() => setShowWidgetConfig(false)} className="btn-icon" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                <X size={13} />
              </button>
            </div>

            {/* Subheader */}
            <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-overlay)', flexShrink: 0 }}>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
                Activa/desactiva widgets, arrastra para reordenar en la pantalla o cambia su tamaño.
              </p>
            </div>

            {/* Content */}
            <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-base)', padding: '16px' }} className="space-y-3">
              {widgets
                .sort((a, b) => a.order - b.order)
                .map((widget) => (
                  <div 
                    key={widget.id}
                    className="linear-card flex items-center justify-between gap-3"
                    style={{ 
                      padding: '10px 12px', 
                      background: widget.visible ? 'var(--bg-surface)' : 'var(--bg-overlay)',
                      opacity: widget.visible ? 1 : 0.6
                    }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <GripVertical size={14} className="text-[var(--text-muted)] cursor-grab" />
                      <div className="min-w-0">
                        <p className="font-semibold text-xs text-[var(--text-primary)] truncate">{widget.name}</p>
                        <p className="text-[10px] text-[var(--text-muted)] mt-0.5">Orden: #{widget.order + 1}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <select 
                        value={widget.size} 
                        onChange={(e) => changeWidgetSize(widget.id, e.target.value)}
                        className="bg-[var(--bg-base)] text-[var(--text-primary)] border border-[var(--border)] rounded px-1.5 py-0.5 text-[10px] focus:outline-none"
                      >
                        {Object.entries(widgetSizes).map(([key, val]) => (
                          <option key={key} value={key}>{val.label}</option>
                        ))}
                      </select>

                      <button 
                        onClick={() => toggleWidgetVisibility(widget.id)}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                          widget.visible 
                            ? 'bg-green-500/10 border-green-500/20 text-green-400' 
                            : 'bg-gray-500/10 border-gray-500/20 text-gray-400'
                        }`}
                      >
                        {widget.visible ? 'Visible' : 'Oculto'}
                      </button>
                    </div>
                  </div>
                ))}
            </div>

            {/* Footer */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg-surface)', flexShrink: 0, display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => {
                  setShowWidgetConfig(false);
                  setShowNewWidgetModal(true);
                }}
                className="flex-1 linear-button-primary text-xs"
              >
                <Plus size={13} />
                Crear Widget
              </button>
              <button 
                onClick={() => {
                  if (window.confirm('¿Restaurar widgets por defecto?')) {
                    setWidgets(getDefaultWidgets());
                    localStorage.setItem('medicalWidgets', JSON.stringify(getDefaultWidgets()));
                  }
                }}
                className="btn-ghost flex-1 text-xs"
              >
                Restablecer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para Crear Widget Personalizado */}
      {showNewWidgetModal && (
        <div className="fixed inset-0 bg-black/70 z-[110] flex items-center justify-center p-4">
          <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl w-full max-w-lg p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <Plus className="text-[var(--accent)]" size={18} />
                  Crear Widget Personalizado
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-1">Crea un gráfico personalizado de salud y rendimiento físico</p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewWidgetModal(false)}
                className="text-[var(--text-muted)] hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateWidget} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                  Nombre del Widget <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={newWidgetConfig.name}
                  onChange={(e) => setNewWidgetConfig(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej: Evolución de Dolor Promedio"
                  className="w-full linear-input"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                    Métrica Física/Médica
                  </label>
                  <select
                    value={newWidgetConfig.metric}
                    onChange={(e) => {
                      const metric = e.target.value;
                      let groupBy = 'mes';
                      if (metric === 'lesiones_cantidad') groupBy = 'tipo';
                      if (metric === 'tiempo_recuperacion') groupBy = 'tipo';
                      setNewWidgetConfig(prev => ({ ...prev, metric, groupBy }));
                    }}
                    className="w-full linear-input"
                  >
                    <option value="dolor_promedio">Nivel de Dolor Promedio</option>
                    <option value="lesiones_cantidad">Cantidad de Lesiones</option>
                    <option value="tiempo_recuperacion">Tiempo de Recuperación Promedio</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                    Tipo de Gráfico
                  </label>
                  <select
                    value={newWidgetConfig.type}
                    onChange={(e) => setNewWidgetConfig(prev => ({ ...prev, type: e.target.value }))}
                    className="w-full linear-input"
                  >
                    <option value="line">Gráfico de Línea</option>
                    <option value="bar">Gráfico de Barras</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                    Agrupar por (Eje X)
                  </label>
                  <select
                    value={newWidgetConfig.groupBy}
                    onChange={(e) => setNewWidgetConfig(prev => ({ ...prev, groupBy: e.target.value }))}
                    className="w-full linear-input"
                  >
                    {newWidgetConfig.metric === 'dolor_promedio' && (
                      <>
                        <option value="mes">Mes</option>
                        <option value="deportista">Deportista</option>
                      </>
                    )}
                    {newWidgetConfig.metric === 'lesiones_cantidad' && (
                      <>
                        <option value="tipo">Tipo de Lesión</option>
                        <option value="deportista">Deportista</option>
                      </>
                    )}
                    {newWidgetConfig.metric === 'tiempo_recuperacion' && (
                      <>
                        <option value="tipo">Tipo de Lesión</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                    Tamaño del Widget
                  </label>
                  <select
                    value={newWidgetConfig.size}
                    onChange={(e) => setNewWidgetConfig(prev => ({ ...prev, size: e.target.value }))}
                    className="w-full linear-input"
                  >
                    <option value="small">Pequeño (1/3)</option>
                    <option value="medium">Mediano (2/3)</option>
                    <option value="large">Grande (Completo)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 justify-end pt-4 border-t border-[var(--border)]">
                <button type="button" onClick={() => setShowNewWidgetModal(false)} className="btn-ghost text-xs px-4 py-2">
                  Cancelar
                </button>
                <button type="submit" className="linear-button-primary text-xs px-4 py-2">
                  Crear Widget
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





