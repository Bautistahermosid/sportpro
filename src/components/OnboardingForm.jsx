import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Users, 
  Trophy, 
  UserCircle, 
  ChevronRight,
  CheckCircle,
  ArrowLeft,
  Building2,
  Plus,
  X
} from 'lucide-react';
import clubService from '../services/clubService';

const OnboardingForm = ({ onComplete, userRole, availableTeams = [] }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    clubId: '',
    clubName: '',
    teamId: '',
    teamName: '',
    sport: '',
    position: '',
    customPosition: ''
  });
  const [errors, setErrors] = useState({});
  const [availableClubs, setAvailableClubs] = useState([]);
  const [showCreateClub, setShowCreateClub] = useState(false);
  const [showCreateTeam, setShowCreateTeam] = useState(false);
  const [clubTeams, setClubTeams] = useState([]);
  const [isLoadingClubs, setIsLoadingClubs] = useState(false);

  // Deportes disponibles
  const sports = [
    { id: 'futbol', name: 'Fútbol', icon: '⚽' },
    { id: 'basquet', name: 'Básquet', icon: '🏀' },
    { id: 'voley', name: 'Vóley', icon: '🏐' },
    { id: 'handball', name: 'Handball', icon: '🤾' },
    { id: 'rugby', name: 'Rugby', icon: '🏉' },
    { id: 'tenis', name: 'Tenis', icon: '🎾' },
    { id: 'natacion', name: 'Natación', icon: '🏊' },
    { id: 'atletismo', name: 'Atletismo', icon: '🏃' },
    { id: 'otro', name: 'Otro', icon: '🏅' }
  ];

  // Posiciones según el deporte
  const positionsBySport = {
    futbol: [
      'Arquero',
      'Defensor Central',
      'Lateral Derecho',
      'Lateral Izquierdo',
      'Mediocampista Defensivo',
      'Mediocampista Central',
      'Mediocampista Ofensivo',
      'Extremo Derecho',
      'Extremo Izquierdo',
      'Delantero Centro',
      'Otra'
    ],
    basquet: [
      'Base',
      'Escolta',
      'Alero',
      'Ala-Pívot',
      'Pívot',
      'Otra'
    ],
    voley: [
      'Armador',
      'Opuesto',
      'Central',
      'Punta Receptor',
      'Líbero',
      'Otra'
    ],
    handball: [
      'Portero',
      'Extremo Izquierdo',
      'Extremo Derecho',
      'Lateral Izquierdo',
      'Lateral Derecho',
      'Central',
      'Pivote',
      'Otra'
    ],
    rugby: [
      'Pilar',
      'Hooker',
      'Segunda Línea',
      'Tercera Línea',
      'Medio Scrum',
      'Apertura',
      'Centro',
      'Wing',
      'Fullback',
      'Otra'
    ],
    tenis: ['Individual', 'Dobles', 'Otra'],
    natacion: ['Estilo Libre', 'Pecho', 'Espalda', 'Mariposa', 'Combinado', 'Otra'],
    atletismo: ['Velocista', 'Fondista', 'Medio Fondo', 'Saltos', 'Lanzamientos', 'Otra'],
    otro: ['Otra']
  };

  const totalSteps = userRole === 'deportista' ? 4 : 3;

  // Cargar clubes disponibles al iniciar
  useEffect(() => {
    loadClubs();
  }, []);

  // Cargar equipos cuando se selecciona un club
  useEffect(() => {
    if (formData.clubId && !showCreateClub) {
      loadClubTeams(formData.clubId);
    }
  }, [formData.clubId]);

  const loadClubs = async () => {
    try {
      setIsLoadingClubs(true);
      const clubs = await clubService.getActiveClubs();
      setAvailableClubs(clubs);
    } catch (error) {
      console.error('Error al cargar clubes:', error);
    } finally {
      setIsLoadingClubs(false);
    }
  };

  const loadClubTeams = async (clubId) => {
    try {
      const teams = await clubService.getClubTeams(clubId);
      setClubTeams(teams);
    } catch (error) {
      console.error('Error al cargar equipos del club:', error);
      setClubTeams([]);
    }
  };

  const handleCreateClub = async () => {
    if (!formData.clubName.trim()) {
      setErrors({ ...errors, clubName: 'El nombre del club es obligatorio' });
      return;
    }

    try {
      const newClub = await clubService.createClub({
        name: formData.clubName,
        isActive: true
      });
      
      setFormData({ ...formData, clubId: newClub.id });
      setAvailableClubs([...availableClubs, newClub]);
      setShowCreateClub(false);
      setClubTeams([]);
    } catch (error) {
      setErrors({ ...errors, clubName: 'Error al crear el club' });
    }
  };

  const handleCreateTeam = async () => {
    if (!formData.teamName.trim()) {
      setErrors({ ...errors, teamName: 'El nombre del equipo es obligatorio' });
      return;
    }

    try {
      const newTeam = await clubService.createTeam({
        name: formData.teamName,
        clubId: parseInt(formData.clubId),
        sport: formData.sport,
        isActive: true
      });
      
      setFormData({ ...formData, teamId: newTeam.id });
      setClubTeams([...clubTeams, newTeam]);
      setShowCreateTeam(false);
    } catch (error) {
      setErrors({ ...errors, teamName: 'Error al crear el equipo' });
    }
  };

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 1) {
      if (!showCreateClub && !formData.clubId) {
        newErrors.clubId = 'Por favor selecciona un club o crea uno nuevo';
      }
      if (showCreateClub && !formData.clubName.trim()) {
        newErrors.clubName = 'El nombre del club es obligatorio';
      }
    } else if (step === 2) {
      if (!showCreateTeam && !formData.teamId) {
        newErrors.teamId = 'Por favor selecciona un equipo o crea uno nuevo';
      }
      if (showCreateTeam && !formData.teamName.trim()) {
        newErrors.teamName = 'El nombre del equipo es obligatorio';
      }
    } else if (step === 3) {
      if (!formData.sport) {
        newErrors.sport = 'Por favor selecciona un deporte';
      }
    } else if (step === 4) {
      if (!formData.position) {
        newErrors.position = 'Por favor selecciona tu posición';
      }
      if (formData.position === 'Otra' && !formData.customPosition.trim()) {
        newErrors.customPosition = 'Por favor especifica tu posición';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < totalSteps) {
        setCurrentStep(currentStep + 1);
      } else {
        handleSubmit();
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setErrors({});
    }
  };

  const handleSubmit = () => {
    const finalData = {
      clubId: formData.clubId ? parseInt(formData.clubId) : null,
      teamId: formData.teamId ? parseInt(formData.teamId) : null,
      sport: formData.sport,
      position: userRole === 'deportista' 
        ? (formData.position === 'Otra' ? formData.customPosition : formData.position)
        : null,
      completedOnboarding: true
    };
    onComplete(finalData);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Limpiar error del campo actual
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Renderizar paso 1: Selección/Creación de club
  const renderStepClub = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/10 rounded-full mb-4">
          <Building2 className="text-blue-500" size={32} />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">¿A qué club perteneces?</h2>
        <p className="text-gray-400">Selecciona un club existente o crea uno nuevo</p>
      </div>

      {!showCreateClub ? (
        <>
          <div className="space-y-3">
            {isLoadingClubs ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                <p className="text-gray-400 mt-2">Cargando clubes...</p>
              </div>
            ) : availableClubs.length > 0 ? (
              availableClubs.map((club) => (
                <button
                  key={club.id}
                  onClick={() => handleInputChange('clubId', club.id.toString())}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    formData.clubId === club.id.toString()
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-white font-semibold">{club.name}</h3>
                      {club.location && (
                        <p className="text-gray-400 text-sm">{club.location}</p>
                      )}
                    </div>
                    {formData.clubId === club.id.toString() && (
                      <CheckCircle className="text-blue-500" size={24} />
                    )}
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center p-8 bg-gray-800 rounded-lg border border-gray-700">
                <Building2 className="text-gray-500 mx-auto mb-3" size={48} />
                <p className="text-gray-400">No hay clubes disponibles</p>
              </div>
            )}
          </div>

          <button
            onClick={() => {
              setShowCreateClub(true);
              setFormData({ ...formData, clubId: '', clubName: '' });
            }}
            className="w-full flex items-center justify-center gap-2 p-4 rounded-lg border-2 border-dashed border-gray-600 hover:border-blue-500 text-gray-400 hover:text-blue-400 transition-all"
          >
            <Plus size={20} />
            Crear nuevo club
          </button>
        </>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Nombre del Club *
            </label>
            <input
              type="text"
              value={formData.clubName}
              onChange={(e) => handleInputChange('clubName', e.target.value)}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ej: Club Deportivo Morón"
            />
            {errors.clubName && (
              <p className="text-red-400 text-sm mt-2">{errors.clubName}</p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setShowCreateClub(false);
                setFormData({ ...formData, clubName: '' });
              }}
              className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleCreateClub}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Crear Club
            </button>
          </div>
        </div>
      )}

      {errors.clubId && !showCreateClub && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
          <p className="text-red-400 text-sm">{errors.clubId}</p>
        </div>
      )}
    </div>
  );

  // Renderizar paso 2: Selección/Creación de equipo
  const renderStepTeam = () => {
    const selectedClub = availableClubs.find(c => c.id.toString() === formData.clubId);
    
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/10 rounded-full mb-4">
            <Users className="text-green-500" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">¿A qué equipo perteneces?</h2>
          <p className="text-gray-400">
            Selecciona un equipo de {selectedClub?.name || 'tu club'} o crea uno nuevo
          </p>
        </div>

        {!showCreateTeam ? (
          <>
            <div className="space-y-3">
              {clubTeams.length > 0 ? (
                clubTeams.map((team) => (
                  <button
                    key={team.id}
                    onClick={() => handleInputChange('teamId', team.id.toString())}
                    className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                      formData.teamId === team.id.toString()
                        ? 'border-green-500 bg-green-500/10'
                        : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-white font-semibold">{team.name}</h3>
                        {team.category && (
                          <p className="text-gray-400 text-sm">Categoría: {team.category}</p>
                        )}
                      </div>
                      {formData.teamId === team.id.toString() && (
                        <CheckCircle className="text-green-500" size={24} />
                      )}
                    </div>
                  </button>
                ))
              ) : (
                <div className="text-center p-8 bg-gray-800 rounded-lg border border-gray-700">
                  <Users className="text-gray-500 mx-auto mb-3" size={48} />
                  <p className="text-gray-400">No hay equipos en este club</p>
                </div>
              )}
            </div>

            <button
              onClick={() => {
                setShowCreateTeam(true);
                setFormData({ ...formData, teamId: '', teamName: '' });
              }}
              className="w-full flex items-center justify-center gap-2 p-4 rounded-lg border-2 border-dashed border-gray-600 hover:border-green-500 text-gray-400 hover:text-green-400 transition-all"
            >
              <Plus size={20} />
              Crear nuevo equipo
            </button>
          </>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Nombre del Equipo *
              </label>
              <input
                type="text"
                value={formData.teamName}
                onChange={(e) => handleInputChange('teamName', e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Ej: Primera División"
              />
              {errors.teamName && (
                <p className="text-red-400 text-sm mt-2">{errors.teamName}</p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowCreateTeam(false);
                  setFormData({ ...formData, teamName: '' });
                }}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateTeam}
                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
              >
                Crear Equipo
              </button>
            </div>
          </div>
        )}

        {errors.teamId && !showCreateTeam && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
            <p className="text-red-400 text-sm">{errors.teamId}</p>
          </div>
        )}
      </div>
    );
  };

  // Renderizar paso 3: Selección de deporte
  const renderStepSport = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-500/10 rounded-full mb-4">
          <Trophy className="text-purple-500" size={32} />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">¿Qué deporte practicas?</h2>
        <p className="text-gray-400">Selecciona tu disciplina deportiva principal</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {sports.map((sport) => (
          <button
            key={sport.id}
            onClick={() => handleInputChange('sport', sport.id)}
            className={`p-4 rounded-lg border-2 transition-all ${
              formData.sport === sport.id
                ? 'border-purple-500 bg-purple-500/10'
                : 'border-gray-700 bg-gray-800 hover:border-gray-600'
            }`}
          >
            <div className="text-center">
              <div className="text-3xl mb-2">{sport.icon}</div>
              <h3 className="text-white font-medium text-sm">{sport.name}</h3>
              {formData.sport === sport.id && (
                <CheckCircle className="text-purple-500 mx-auto mt-2" size={20} />
              )}
            </div>
          </button>
        ))}
      </div>

      {errors.sport && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
          <p className="text-red-400 text-sm">{errors.sport}</p>
        </div>
      )}
    </div>
  );

  // Renderizar paso 4: Selección de posición (solo para deportistas)
  const renderStepPosition = () => {
    const positions = positionsBySport[formData.sport] || ['Otra'];

    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-500/10 rounded-full mb-4">
            <UserCircle className="text-orange-500" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">¿Cuál es tu posición?</h2>
          <p className="text-gray-400">Selecciona el rol que desempeñas en el equipo</p>
        </div>

        <div className="space-y-3">
          {positions.map((position) => (
            <button
              key={position}
              onClick={() => handleInputChange('position', position)}
              className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                formData.position === position
                  ? 'border-orange-500 bg-orange-500/10'
                  : 'border-gray-700 bg-gray-800 hover:border-gray-600'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-white font-medium">{position}</span>
                {formData.position === position && (
                  <CheckCircle className="text-orange-500" size={24} />
                )}
              </div>
            </button>
          ))}
        </div>

        {formData.position === 'Otra' && (
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Especifica tu posición
            </label>
            <input
              type="text"
              value={formData.customPosition}
              onChange={(e) => handleInputChange('customPosition', e.target.value)}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="Ej: Mediocampista mixto"
            />
            {errors.customPosition && (
              <p className="text-red-400 text-sm mt-2">{errors.customPosition}</p>
            )}
          </div>
        )}

        {errors.position && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
            <p className="text-red-400 text-sm">{errors.position}</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Activity className="text-blue-500" size={48} />
            <h1 className="text-3xl font-bold text-white">SportsPro</h1>
          </div>
          <p className="text-gray-400">Completa tu perfil para comenzar</p>
        </div>

        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">
              Paso {currentStep} de {totalSteps}
            </span>
            <span className="text-sm text-gray-400">
              {Math.round((currentStep / totalSteps) * 100)}%
            </span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* Form container */}
        <div className="bg-gray-900 rounded-xl p-8 border border-gray-800">
          {currentStep === 1 && renderStepClub()}
          {currentStep === 2 && renderStepTeam()}
          {currentStep === 3 && renderStepSport()}
          {currentStep === 4 && renderStepPosition()}

          {/* Navigation buttons */}
          <div className="flex gap-3 mt-8">
            {currentStep > 1 && (
              <button
                onClick={handleBack}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors border border-gray-700"
              >
                <ArrowLeft size={20} />
                Atrás
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={availableTeams.length === 0 && currentStep === 1}
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 font-semibold rounded-lg transition-colors ${
                availableTeams.length === 0 && currentStep === 1
                  ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {currentStep === totalSteps ? (
                <>
                  Completar
                  <CheckCircle size={20} />
                </>
              ) : (
                <>
                  Siguiente
                  <ChevronRight size={20} />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Skip option for CT */}
        {userRole === 'ct' && (
          <div className="text-center mt-6">
            <button
              onClick={() => onComplete({ completedOnboarding: true })}
              className="text-gray-400 hover:text-white text-sm transition-colors"
            >
              Omitir y completar después
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default OnboardingForm;
