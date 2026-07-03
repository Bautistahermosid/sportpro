import React, { useState, useEffect } from 'react';
import {
  Building2,
  Plus,
  Edit,
  Trash2,
  Users,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Palette,
  Trophy,
  ChevronRight,
  ChevronDown,
  X,
  Save,
  AlertCircle,
  CheckCircle,
  UserPlus,
  Shield,
  Search,
  Key,
  User
} from 'lucide-react';
import clubService from '../services/clubService';
import userService from '../services/userService';
import { useAuth } from '../contexts/AuthContext';

const GestionClubes = ({ createClubTrigger }) => {
  const { user } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState('info'); // 'info' or 'members'
  const [clubs, setClubs] = useState([]);
  const [selectedClub, setSelectedClub] = useState(null);
  const [clubTeams, setClubTeams] = useState({});
  const [expandedClubs, setExpandedClubs] = useState(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [showClubModal, setShowClubModal] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [editingClub, setEditingClub] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    if (createClubTrigger > 0) {
      handleCreateClub();
    }
  }, [createClubTrigger]);

  // Estados para Miembros del Equipo
  const [members, setMembers] = useState([]);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [memberLoading, setMemberLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [memberForm, setMemberForm] = useState({
    username: '',
    password: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'deportista',
    categories: []
  });

  const [clubForm, setClubForm] = useState({
    name: '',
    description: '',
    location: '',
    address: '',
    phone: '',
    email: '',
    foundedYear: '',
    colors: '',
    isActive: true
  });

  const [teamForm, setTeamForm] = useState({
    name: '',
    description: '',
    category: '',
    sport: '',
    clubId: null
  });

  useEffect(() => {
    if (user) {
      loadClubs();
    }
  }, [user]);

  useEffect(() => {
    if (activeSubTab === 'members' && user?.role === 'ct' && user?.username !== 'admin') {
      loadMembers();
    }
  }, [activeSubTab]);

  const loadClubs = async () => {
    try {
      setIsLoading(true);
      if (user?.role === 'ct' && user?.username !== 'admin') {
        if (user.clubId) {
          const myClub = await clubService.getClubById(user.clubId);
          setClubs([myClub]);
          // Auto-expand and load divisions
          const newExpanded = new Set([user.clubId]);
          setExpandedClubs(newExpanded);
          await loadClubTeams(user.clubId);
        } else {
          setClubs([]);
        }
      } else {
        const data = await clubService.getAllClubs();
        setClubs(data);
      }
    } catch (error) {
      showNotification('Error al cargar clubes', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMembers = async () => {
    try {
      setMemberLoading(true);
      const data = await userService.getUsers();
      setMembers(data);
    } catch (error) {
      showNotification('Error al cargar miembros del equipo', 'error');
    } finally {
      setMemberLoading(false);
    }
  };

  const handleCreateMember = () => {
    setMemberForm({
      username: '',
      password: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      role: 'deportista',
    categories: []
  });
    setShowMemberModal(true);
  };

  const handleSaveMember = async () => {
    try {
      if (!memberForm.username.trim() || !memberForm.password.trim() || !memberForm.firstName.trim() || !memberForm.lastName.trim() || !memberForm.email.trim()) {
        showNotification('Por favor completa todos los campos obligatorios', 'error');
        return;
      }
      if (memberForm.password.length < 6) {
        showNotification('La contraseña debe tener al menos 6 caracteres', 'error');
        return;
      }

      await userService.createUser(memberForm);
      showNotification('Miembro del equipo creado exitosamente');
      setShowMemberModal(false);
      loadMembers();
    } catch (error) {
      showNotification(error.message || 'Error al crear miembro', 'error');
    }
  };

  const handleDeleteMember = async (memberId) => {
    if (memberId === user?.id) {
      showNotification('No puedes eliminar tu propia cuenta', 'error');
      return;
    }
    if (!confirm('¿Estás seguro de que deseas eliminar este miembro del equipo?')) {
      return;
    }

    try {
      await userService.deleteUser(memberId);
      showNotification('Miembro del equipo eliminado exitosamente');
      loadMembers();
    } catch (error) {
      showNotification('Error al eliminar miembro', 'error');
    }
  };

  const loadClubTeams = async (clubId) => {
    try {
      const teams = await clubService.getClubTeams(clubId);
      setClubTeams(prev => ({ ...prev, [clubId]: teams }));
    } catch (error) {
      showNotification('Error al cargar categorías del club', 'error');
    }
  };

  const toggleClubExpansion = async (clubId) => {
    const newExpanded = new Set(expandedClubs);
    if (expandedClubs.has(clubId)) {
      newExpanded.delete(clubId);
    } else {
      newExpanded.add(clubId);
      if (!clubTeams[clubId]) {
        await loadClubTeams(clubId);
      }
    }
    setExpandedClubs(newExpanded);
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleCreateClub = () => {
    setEditingClub(null);
    setClubForm({
      name: '',
      description: '',
      location: '',
      address: '',
      phone: '',
      email: '',
      foundedYear: '',
      colors: '',
      isActive: true
    });
    setShowClubModal(true);
  };

  const handleEditClub = (club) => {
    setEditingClub(club);
    setClubForm({
      name: club.name,
      description: club.description || '',
      location: club.location || '',
      address: club.address || '',
      phone: club.phone || '',
      email: club.email || '',
      foundedYear: club.foundedYear || '',
      colors: club.colors || '',
      isActive: club.isActive
    });
    setShowClubModal(true);
  };

  const handleSaveClub = async () => {
    try {
      if (!clubForm.name.trim()) {
        showNotification('El nombre del club es obligatorio', 'error');
        return;
      }

      const clubData = {
        ...clubForm,
        foundedYear: clubForm.foundedYear ? parseInt(clubForm.foundedYear) : null
      };

      if (editingClub) {
        await clubService.updateClub(editingClub.id, clubData);
        showNotification('Organización actualizada exitosamente');
      } else {
        await clubService.createClub(clubData);
        showNotification('Organización creada exitosamente');
      }

      setShowClubModal(false);
      loadClubs();
    } catch (error) {
      showNotification('Error al guardar club', 'error');
    }
  };

  const handleDeleteClub = async (clubId) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este club? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      await clubService.deleteClub(clubId);
      showNotification('Organización eliminada exitosamente');
      loadClubs();
    } catch (error) {
      showNotification('Error al eliminar club', 'error');
    }
  };

  const handleCreateTeam = (club) => {
    setSelectedClub(club);
    setTeamForm({
      name: '',
      description: '',
      category: '',
      sport: '',
      clubId: club.id
    });
    setShowTeamModal(true);
  };

  const handleSaveTeam = async () => {
    try {
      if (!teamForm.name.trim()) {
        showNotification('El nombre de la categoría es obligatorio', 'error');
        return;
      }

      await clubService.createTeam(teamForm);
      showNotification('Categoría creada exitosamente');
      setShowTeamModal(false);
      
      // Recargar equipos del club
      if (selectedClub) {
        await loadClubTeams(selectedClub.id);
      }
    } catch (error) {
      showNotification('Error al crear categoría', 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Notificación */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white`}>
          {notification.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <Building2 size={32} />
            {user?.role === 'ct' && user?.username !== 'admin' ? 'Gestión de la Organización' : 'Gestión de Organizaciones'}
          </h1>
          <p className="text-gray-400 mt-1">
            {user?.role === 'ct' && user?.username !== 'admin' 
              ? 'Administra tu club, categorías y miembros de tu equipo' 
              : 'Administra clubes y sus categorías'}
          </p>
        </div>
      </div>

      {/* Sub-tabs (solo para CTs regulares) */}
      {user?.role === 'ct' && user?.username !== 'admin' && (
        <div className="flex border-b mb-6 gap-6" style={{ borderColor: 'var(--border)' }}>
          <button
            onClick={() => setActiveSubTab('info')}
            className={`pb-3 text-sm font-semibold transition-all relative`}
            style={{
              color: activeSubTab === 'info' ? 'var(--accent)' : 'var(--text-muted)',
              borderBottom: activeSubTab === 'info' ? '2px solid var(--accent)' : '2px solid transparent'
            }}
            onMouseEnter={(e) => { if(activeSubTab !== 'info') e.currentTarget.style.color = 'var(--text-primary)' }}
            onMouseLeave={(e) => { if(activeSubTab !== 'info') e.currentTarget.style.color = 'var(--text-muted)' }}
          >
            Información de la Organización
          </button>
          <button
            onClick={() => setActiveSubTab('members')}
            className={`pb-3 text-sm font-semibold transition-all relative`}
            style={{
              color: activeSubTab === 'members' ? 'var(--accent)' : 'var(--text-muted)',
              borderBottom: activeSubTab === 'members' ? '2px solid var(--accent)' : '2px solid transparent'
            }}
            onMouseEnter={(e) => { if(activeSubTab !== 'members') e.currentTarget.style.color = 'var(--text-primary)' }}
            onMouseLeave={(e) => { if(activeSubTab !== 'members') e.currentTarget.style.color = 'var(--text-muted)' }}
          >
            Miembros del Equipo
          </button>
        </div>
      )}

      {/* Lista de Clubes */}
      {(activeSubTab === 'info' || user?.username === 'admin') && (
        <div className="space-y-4">
          {clubs.length === 0 ? (
            <div className="linear-card rounded-lg p-12 text-center">
              <Building2 className="text-gray-600 mx-auto mb-4" size={64} />
              <p className="text-gray-400 text-lg mb-4">No hay organizaciones registradas</p>
              {(user?.role !== 'ct' || user?.username === 'admin') && (
                <button
                  onClick={handleCreateClub}
                  className="linear-button-primary"
                >
                  Crear primera organización
                </button>
              )}
            </div>
          ) : (
            clubs.map(club => (
              <div key={club.id} className="linear-card rounded-lg border border-[var(--border)] overflow-hidden">
                {/* Header del Club */}
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <button
                          onClick={() => toggleClubExpansion(club.id)}
                          className="text-gray-400 hover:text-white transition-colors"
                        >
                          {expandedClubs.has(club.id) ? (
                            <ChevronDown size={20} />
                          ) : (
                            <ChevronRight size={20} />
                          )}
                        </button>
                        <h3 className="text-xl font-bold text-white">{club.name}</h3>
                        {!club.isActive && (
                          <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded">
                            Inactivo
                          </span>
                        )}
                      </div>
                      
                      {club.description && (
                        <p className="text-gray-400 ml-8">{club.description}</p>
                      )}

                      <div className="flex flex-wrap gap-4 mt-3 ml-8">
                        {club.location && (
                          <div className="flex items-center gap-1 text-gray-400 text-sm">
                            <MapPin size={16} />
                            {club.location}
                          </div>
                        )}
                        {club.foundedYear && (
                          <div className="flex items-center gap-1 text-gray-400 text-sm">
                            <Calendar size={16} />
                            Fundado en {club.foundedYear}
                          </div>
                        )}
                        {club.colors && (
                          <div className="flex items-center gap-1 text-gray-400 text-sm">
                            <Palette size={16} />
                            {club.colors}
                          </div>
                        )}
                        {club.teams && club.teams.length > 0 && (
                          <div className="flex items-center gap-1 text-gray-400 text-sm">
                            <Trophy size={16} />
                            {club.teams.length} {club.teams.length === 1 ? 'categoría' : 'categorías'}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Acciones */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditClub(club)}
                        className="btn-icon"
                        title="Editar club"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleCreateTeam(club)}
                        className="btn-icon"
                        title="Agregar categoría"
                      >
                        <Plus size={18} />
                      </button>
                      {/* Solo el Super Admin puede eliminar un club */}
                      {(user?.role !== 'ct' || user?.username === 'admin') && (
                        <button
                          onClick={() => handleDeleteClub(club.id)}
                          className="btn-icon"
                          title="Eliminar organización"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

              {/* Categorías (equipos) del Club */}
              {expandedClubs.has(club.id) && (
                <div className="border-t border-[var(--border)] linear-card/50 p-4">
                  <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                    <Users size={16} />
                    Categorías
                  </h4>
                  {clubTeams[club.id] && clubTeams[club.id].length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {clubTeams[club.id].map(team => (
                        <div key={team.id} className="linear-card p-3 rounded border border-[var(--border)]">
                          <h5 className="font-semibold text-white">{team.name}</h5>
                          <div className="flex flex-wrap gap-2 mt-2 text-xs text-gray-400">
                            {team.category && (
                              <span className="px-2 py-1 bg-gray-700 rounded">
                                Categoría {team.category}
                              </span>
                            )}
                            {team.sport && (
                              <span className="px-2 py-1 bg-gray-700 rounded">
                                {team.sport}
                              </span>
                            )}
                            {team.coaches && team.coaches.length > 0 && (
                              <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded">
                                {team.coaches.length} {team.coaches.length === 1 ? 'CT' : 'CTs'}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-gray-500">
                      <Users className="mx-auto mb-2" size={32} />
                      <p>No hay categorías en este club</p>
                      <button
                        onClick={() => handleCreateTeam(club)}
                        className="mt-2 text-blue-400 hover:text-blue-300 text-sm"
                      >
                        Crear primera categoría
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    )}

      {/* Modal: Crear/Editar Organización */}
      {showClubModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="linear-card rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">
                  {editingClub ? 'Editar Organización' : 'Nueva Organización'}
                </h2>
                <button
                  onClick={() => setShowClubModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Nombre de la Organización *
                  </label>
                  <input
                    type="text"
                    value={clubForm.name}
                    onChange={(e) => setClubForm({ ...clubForm, name: e.target.value })}
                    className="linear-input"
                    placeholder="Ej: Club Atlético River Plate"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Descripción
                  </label>
                  <textarea
                    value={clubForm.description}
                    onChange={(e) => setClubForm({ ...clubForm, description: e.target.value })}
                    className="linear-input"
                    rows="3"
                    placeholder="Descripción de la organización"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <MapPin className="inline mr-1" size={16} />
                      Ubicación
                    </label>
                    <input
                      type="text"
                      value={clubForm.location}
                      onChange={(e) => setClubForm({ ...clubForm, location: e.target.value })}
                      className="linear-input"
                      placeholder="Ej: Buenos Aires"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <Calendar className="inline mr-1" size={16} />
                      Año de Fundación
                    </label>
                    <input
                      type="number"
                      value={clubForm.foundedYear}
                      onChange={(e) => setClubForm({ ...clubForm, foundedYear: e.target.value })}
                      className="linear-input"
                      placeholder="Ej: 1901"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Dirección
                  </label>
                  <input
                    type="text"
                    value={clubForm.address}
                    onChange={(e) => setClubForm({ ...clubForm, address: e.target.value })}
                    className="linear-input"
                    placeholder="Ej: Av. Figueroa Alcorta 7597"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <Phone className="inline mr-1" size={16} />
                      Teléfono
                    </label>
                    <input
                      type="tel"
                      value={clubForm.phone}
                      onChange={(e) => setClubForm({ ...clubForm, phone: e.target.value })}
                      className="linear-input"
                      placeholder="Ej: +54 11 1234-5678"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <Mail className="inline mr-1" size={16} />
                      Email
                    </label>
                    <input
                      type="email"
                      value={clubForm.email}
                      onChange={(e) => setClubForm({ ...clubForm, email: e.target.value })}
                      className="linear-input"
                      placeholder="Ej: contacto@club.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <Palette className="inline mr-1" size={16} />
                    Colores
                  </label>
                  <input
                    type="text"
                    value={clubForm.colors}
                    onChange={(e) => setClubForm({ ...clubForm, colors: e.target.value })}
                    className="linear-input"
                    placeholder="Ej: Rojo y Blanco"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={clubForm.isActive}
                    onChange={(e) => setClubForm({ ...clubForm, isActive: e.target.checked })}
                    className="w-4 h-4 linear-card border-[var(--border)] rounded"
                  />
                  <label htmlFor="isActive" className="text-sm text-gray-300">
                    Organización activa
                  </label>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowClubModal(false)}
                  className="flex-1 px-4 py-2 linear-card hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveClub}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <Save size={20} />
                  {editingClub ? 'Actualizar' : 'Crear Club'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Crear Categoría */}
      {showTeamModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="linear-card rounded-lg max-w-lg w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">
                  Nueva Categoría en {selectedClub?.name}
                </h2>
                <button
                  onClick={() => setShowTeamModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Nombre de la Categoría *
                  </label>
                  <input
                    type="text"
                    value={teamForm.name}
                    onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                    className="linear-input"
                    placeholder="Ej: Primera División"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Categoría
                  </label>
                  <input
                    type="text"
                    value={teamForm.category}
                    onChange={(e) => setTeamForm({ ...teamForm, category: e.target.value })}
                    className="linear-input"
                    placeholder="Ej: Sub-20, Senior, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Deporte
                  </label>
                  <select
                    value={teamForm.sport}
                    onChange={(e) => setTeamForm({ ...teamForm, sport: e.target.value })}
                    className="linear-input"
                  >
                    <option value="">Seleccionar deporte</option>
                    <option value="futbol">Fútbol</option>
                    <option value="basquet">Básquet</option>
                    <option value="voley">Vóley</option>
                    <option value="handball">Handball</option>
                    <option value="rugby">Rugby</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Descripción
                  </label>
                  <textarea
                    value={teamForm.description}
                    onChange={(e) => setTeamForm({ ...teamForm, description: e.target.value })}
                    className="linear-input"
                    rows="3"
                    placeholder="Descripción de la categoría"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowTeamModal(false)}
                  className="flex-1 px-4 py-2 linear-card hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveTeam}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                >
                  <Save size={20} />
                  Crear Categoría
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vista de Miembros del Equipo */}
      {activeSubTab === 'members' && user?.role === 'ct' && user?.username !== 'admin' && (
        <div className="space-y-6">
          {/* Barra de herramientas */}
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="text"
                placeholder="Buscar miembro por nombre, usuario o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="linear-input pl-10"
              />
            </div>
            <button
              onClick={handleCreateMember}
              className="linear-button-primary self-end md:self-auto"
            >
              <UserPlus size={20} />
              Nuevo Miembro
            </button>
          </div>

          {/* Tabla / Grid de miembros */}
          {memberLoading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <div className="linear-card rounded-lg border border-[var(--border)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="linear-card border-b border-[var(--border)] text-gray-400 text-xs uppercase font-semibold">
                      <th className="p-4">Miembro</th>
                      <th className="p-4">Usuario</th>
                      <th className="p-4">Rol</th>
                      <th className="p-4">Contacto</th>
                      <th className="p-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700 text-sm">
                    {members
                      .filter(m => {
                        const searchLower = searchTerm.toLowerCase();
                        return (
                          m.firstName?.toLowerCase().includes(searchLower) ||
                          m.lastName?.toLowerCase().includes(searchLower) ||
                          m.username?.toLowerCase().includes(searchLower) ||
                          m.email?.toLowerCase().includes(searchLower)
                        );
                      })
                      .map(member => (
                        <tr key={member.id} className="hover:bg-gray-700/30 transition-colors">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold">
                                {member.firstName?.[0] || ''}{member.lastName?.[0] || ''}
                              </div>
                              <div>
                                <div className="font-semibold text-white">
                                  {member.firstName} {member.lastName}
                                </div>
                                <div className="text-xs text-gray-400">ID: {member.id}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-gray-300 font-medium">@{member.username}</td>
                          <td className="p-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                              member.role === 'ct' 
                                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' 
                                : 'bg-green-500/20 text-green-400 border border-green-500/30'
                            }`}>
                              <Shield size={12} />
                              {member.role === 'ct' ? 'Entrenador (CT)' : 'Atleta'}
                            </span>
                          </td>
                          <td className="p-4 space-y-1">
                            <div className="flex items-center gap-1.5 text-gray-300">
                              <Mail size={14} className="text-gray-500" />
                              <span>{member.email}</span>
                            </div>
                            {member.phone && (
                              <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                                <Phone size={12} className="text-gray-500" />
                                <span>{member.phone}</span>
                              </div>
                            )}
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => handleDeleteMember(member.id)}
                              disabled={member.id === user?.id}
                              className={`p-2 rounded transition-colors ${
                                member.id === user?.id 
                                  ? 'text-gray-600 cursor-not-allowed' 
                                  : 'bg-red-500/10 hover:bg-red-500/20 text-red-400'
                              }`}
                              title={member.id === user?.id ? 'No puedes eliminarte a ti mismo' : 'Eliminar miembro'}
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    {members.filter(m => {
                      const searchLower = searchTerm.toLowerCase();
                      return (
                        m.firstName?.toLowerCase().includes(searchLower) ||
                        m.lastName?.toLowerCase().includes(searchLower) ||
                        m.username?.toLowerCase().includes(searchLower) ||
                        m.email?.toLowerCase().includes(searchLower)
                      );
                    }).length === 0 && (
                      <tr>
                        <td colSpan="5" className="text-center p-8 text-gray-500">
                          No se encontraron miembros del equipo
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal: Crear Miembro del Equipo */}
      {showMemberModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="linear-card rounded-lg max-w-lg w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <UserPlus size={24} className="text-blue-500" />
                  Nuevo Miembro del Equipo
                </h2>
                <button
                  onClick={() => setShowMemberModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Nombre *
                    </label>
                    <input
                      type="text"
                      value={memberForm.firstName}
                      onChange={(e) => setMemberForm({ ...memberForm, firstName: e.target.value })}
                      className="linear-input"
                      placeholder="Nombre"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Apellido *
                    </label>
                    <input
                      type="text"
                      value={memberForm.lastName}
                      onChange={(e) => setMemberForm({ ...memberForm, lastName: e.target.value })}
                      className="linear-input"
                      placeholder="Apellido"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
                    <input
                      type="email"
                      value={memberForm.email}
                      onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                      className="linear-input pl-10"
                      placeholder="correo@ejemplo.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Teléfono
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
                    <input
                      type="tel"
                      value={memberForm.phone}
                      onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
                      className="linear-input pl-10"
                      placeholder="Ej: +54 11 1234-5678"
                    />
                  </div>
                </div>

                <div className="border-t border-[var(--border)] pt-4">
                  <h3 className="text-sm font-semibold text-blue-400 mb-3">Credenciales de Acceso</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Usuario *
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
                        <input
                          type="text"
                          value={memberForm.username}
                          onChange={(e) => setMemberForm({ ...memberForm, username: e.target.value })}
                          className="linear-input pl-10"
                          placeholder="Nombre de usuario"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Contraseña *
                      </label>
                      <div className="relative">
                        <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
                        <input
                          type="password"
                          value={memberForm.password}
                          onChange={(e) => setMemberForm({ ...memberForm, password: e.target.value })}
                          className="linear-input pl-10"
                          placeholder="Mínimo 6 caracteres"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Rol del Miembro *
                      </label>
                      <select
                        value={memberForm.role}
                        onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}
                        className="linear-input"
                      >
                        <option value="deportista">Atleta (Solo acceso a sus datos e historial)</option>
                        <option value="ct">Entrenador (CT - Acceso a datos de sus categorías)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2 mt-4">
                        Categoría(s) asignada(s) *
                      </label>
                      {memberForm.role === 'deportista' ? (
                        <select 
                          value={memberForm.categories?.[0] || ''} 
                          onChange={(e) => setMemberForm({ ...memberForm, categories: [e.target.value] })}
                          className="linear-input"
                        >
                          <option value="">Selecciona una categoría</option>
                          {clubs[0] && clubTeams[clubs[0].id]?.map(team => (
                            <option key={team.id} value={team.id}>{team.name}</option>
                          ))}
                        </select>
                      ) : (
                        <div className="space-y-2 max-h-40 overflow-y-auto linear-card p-3 rounded-lg border border-[var(--border)]">
                          {clubs[0] && clubTeams[clubs[0].id]?.map(team => (
                            <label key={team.id} className="flex items-center gap-2 cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={memberForm.categories?.includes(team.id) || false}
                                onChange={(e) => {
                                  const newCategories = e.target.checked 
                                    ? [...(memberForm.categories || []), team.id]
                                    : (memberForm.categories || []).filter(id => id !== team.id);
                                  setMemberForm({ ...memberForm, categories: newCategories });
                                }}
                                className="rounded bg-gray-700 border-gray-600"
                              />
                              <span className="text-gray-300 text-sm">{team.name}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowMemberModal(false)}
                  className="flex-1 px-4 py-2 linear-card hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveMember}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <Save size={20} />
                  Crear Miembro
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionClubes;
