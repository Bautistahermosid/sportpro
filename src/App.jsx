import React from 'react';
import { useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import OnboardingForm from './components/OnboardingForm';
import SportsDashboard from './components/SportsDashboard';

const App = () => {
  const { 
    isAuthenticated, 
    isLoading, 
    login, 
    needsOnboarding, 
    completeOnboarding,
    user 
  } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Cargando...</p>
        </div>
      </div>
    );
  }

  // Flujo de navegación
  if (!isAuthenticated()) {
    return <Login onLogin={login} />;
  }

  if (needsOnboarding()) {
    return (
      <OnboardingForm 
        onComplete={completeOnboarding}
        userRole={user?.role}
        availableTeams={user?.teams || []}
      />
    );
  }

  return <SportsDashboard />;
};

export default App;
