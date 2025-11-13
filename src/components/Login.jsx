import React, { useState } from 'react';
import { Activity, Eye, EyeOff, User, Lock } from 'lucide-react';

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'deportista' // Por defecto deportista
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Validación básica
    if (!formData.username || !formData.password) {
      setError('Por favor completa todos los campos');
      return;
    }

    // Simulación de autenticación - en producción esto sería una llamada a API
    const validCredentials = {
      'ct': { 
        password: 'ct123', 
        role: 'ct',
        teams: [
          { id: 1, name: 'Morón 1', location: 'Morón', category: '1' },
          { id: 2, name: 'Morón 2', location: 'Morón', category: '2' },
          { id: 3, name: 'Morón 3', location: 'Morón', category: '3' }
        ]
      },
      'deportista': { 
        password: 'deportista123', 
        role: 'deportista',
        teams: []
      },
      'admin': { 
        password: 'admin123', 
        role: 'ct',
        teams: [
          { id: 1, name: 'Morón 1', location: 'Morón', category: '1' },
          { id: 2, name: 'Morón 2', location: 'Morón', category: '2' },
          { id: 3, name: 'Morón 3', location: 'Morón', category: '3' },
          { id: 4, name: 'Laferrere 1', location: 'Laferrere', category: '1' },
          { id: 5, name: 'Laferrere 2', location: 'Laferrere', category: '2' }
        ]
      }
    };

    const user = validCredentials[formData.username.toLowerCase()];
    
    if (user && user.password === formData.password) {
      onLogin({
        username: formData.username,
        role: user.role,
        teams: user.teams || [],
        isAuthenticated: true
      });
    } else {
      setError('Usuario o contraseña incorrectos');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo y título */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Activity className="text-blue-500" size={48} />
            <h1 className="text-3xl font-bold text-white">SportsPro</h1>
          </div>
          <p className="text-gray-400">Sistema de Análisis Deportivo</p>
        </div>

        {/* Formulario de login */}
        <div className="bg-gray-900 rounded-xl p-8 border border-gray-800">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">Iniciar Sesión</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Campo de usuario */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Usuario
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ingresa tu usuario"
                />
              </div>
            </div>

            {/* Campo de contraseña */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-12 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ingresa tu contraseña"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Mensaje de error */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Botón de login */}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
            >
              Iniciar Sesión
            </button>
          </form>

          {/* Información de usuarios de prueba */}
          <div className="mt-8 p-4 bg-gray-800 rounded-lg border border-gray-700">
            <h3 className="text-sm font-semibold text-gray-300 mb-3">Usuarios de Prueba:</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">CT (Entrenador):</span>
                <span className="text-white">ct / ct123</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Deportista:</span>
                <span className="text-white">deportista / deportista123</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Admin:</span>
                <span className="text-white">admin / admin123</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
