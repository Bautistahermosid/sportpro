import React, { createContext, useContext, useState, useEffect } from 'react';
import userService from '../services/userService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Verificar si hay datos de usuario guardados en localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('sportsProUser');
    const savedTeam = localStorage.getItem('sportsProSelectedTeam');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        
        // Si hay un equipo guardado y el usuario tiene acceso a él, restaurarlo
        if (savedTeam) {
          try {
            const teamData = JSON.parse(savedTeam);
            // Verificar que el usuario tenga acceso a este equipo
            if (userData.teams && userData.teams.some(t => t.id === teamData.id)) {
              setSelectedTeam(teamData);
            } else if (userData.teams && userData.teams.length > 0) {
              // Si el equipo guardado ya no es válido, seleccionar el primero disponible
              setSelectedTeam(userData.teams[0]);
              localStorage.setItem('sportsProSelectedTeam', JSON.stringify(userData.teams[0]));
            }
          } catch (error) {
            console.error('Error al cargar equipo seleccionado:', error);
          }
        } else if (userData.teams && userData.teams.length > 0) {
          // Si no hay equipo guardado pero el usuario tiene equipos, seleccionar el primero
          setSelectedTeam(userData.teams[0]);
          localStorage.setItem('sportsProSelectedTeam', JSON.stringify(userData.teams[0]));
        }
      } catch (error) {
        console.error('Error al cargar datos de usuario:', error);
        localStorage.removeItem('sportsProUser');
        localStorage.removeItem('sportsProSelectedTeam');
      }
    }
    setIsLoading(false);
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('sportsProUser', JSON.stringify(userData));
    
    // Si el usuario tiene equipos, seleccionar el primero por defecto
    if (userData.teams && userData.teams.length > 0) {
      const firstTeam = userData.teams[0];
      setSelectedTeam(firstTeam);
      localStorage.setItem('sportsProSelectedTeam', JSON.stringify(firstTeam));
    }
  };

  const completeOnboarding = async (onboardingData) => {
    try {
      // Llamar a la API para completar el onboarding en el backend
      const updatedUserFromApi = await userService.completeOnboarding(user.id, onboardingData);
      
      const updatedUser = {
        ...user,
        ...updatedUserFromApi,
        isAuthenticated: true,
        completedOnboarding: true
      };
      
      setUser(updatedUser);
      localStorage.setItem('sportsProUser', JSON.stringify(updatedUser));
      
      // Si se seleccionó un equipo en el onboarding, actualizarlo
      if (onboardingData.teamId && user.teams) {
        const team = user.teams.find(t => t.id === onboardingData.teamId);
        if (team) {
          setSelectedTeam(team);
          localStorage.setItem('sportsProSelectedTeam', JSON.stringify(team));
        }
      }
    } catch (error) {
      console.error('Error al completar onboarding:', error);
      // En caso de error, actualizar localmente de todas formas
      const updatedUser = {
        ...user,
        ...onboardingData,
        completedOnboarding: true
      };
      setUser(updatedUser);
      localStorage.setItem('sportsProUser', JSON.stringify(updatedUser));
      
      if (onboardingData.teamId && user.teams) {
        const team = user.teams.find(t => t.id === onboardingData.teamId);
        if (team) {
          setSelectedTeam(team);
          localStorage.setItem('sportsProSelectedTeam', JSON.stringify(team));
        }
      }
    }
  };

  const needsOnboarding = () => {
    return user && user.isAuthenticated && !user.completedOnboarding;
  };

  const logout = () => {
    setUser(null);
    setSelectedTeam(null);
    localStorage.removeItem('sportsProUser');
    localStorage.removeItem('sportsProSelectedTeam');
  };

  const selectTeam = (team) => {
    // Verificar que el usuario tenga acceso a este equipo
    if (user && user.teams && user.teams.some(t => t.id === team.id)) {
      setSelectedTeam(team);
      localStorage.setItem('sportsProSelectedTeam', JSON.stringify(team));
    } else {
      console.error('El usuario no tiene acceso a este equipo');
    }
  };

  const isAuthenticated = () => {
    return user && user.isAuthenticated;
  };

  const hasRole = (role) => {
    return user && user.role === role;
  };

  const isCT = () => {
    return hasRole('ct');
  };

  const isDeportista = () => {
    return hasRole('deportista');
  };

  const isAdmin = () => {
    return hasRole('admin');
  };

  // Verificar si el usuario tiene acceso a un equipo específico
  const hasAccessToTeam = (teamId) => {
    if (!user || !user.teams) return false;
    return user.teams.some(team => team.id === teamId);
  };

  // Verificar si el usuario tiene acceso a una ubicación específica
  const hasAccessToLocation = (location) => {
    if (!user || !user.teams) return false;
    return user.teams.some(team => team.location === location);
  };

  // Obtener equipos del usuario filtrados por ubicación
  const getTeamsByLocation = (location) => {
    if (!user || !user.teams) return [];
    return user.teams.filter(team => team.location === location);
  };

  const value = {
    user,
    selectedTeam,
    login,
    logout,
    selectTeam,
    isAuthenticated,
    hasRole,
    isCT,
    isDeportista,
    isAdmin,
    hasAccessToTeam,
    hasAccessToLocation,
    getTeamsByLocation,
    completeOnboarding,
    needsOnboarding,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
