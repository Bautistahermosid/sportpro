import React, { useState } from 'react';
import { Activity, Eye, EyeOff, User, Lock, Loader2, Building, Mail, MapPin } from 'lucide-react';

const Login = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    firstName: '',
    lastName: '',
    email: '',
    clubName: '',
    clubLocation: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

    if (isRegister) {
      // Validación de registro
      if (!formData.username || !formData.password || !formData.firstName || !formData.lastName || !formData.email || !formData.clubName) {
        setError('Por favor completa todos los campos obligatorios');
        setLoading(false);
        return;
      }
      if (formData.password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/register-club`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username: formData.username,
            password: formData.password,
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            clubName: formData.clubName,
            clubLocation: formData.clubLocation
          })
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.message || 'Error al registrar el club');
        }

        const data = await response.json();
        localStorage.setItem('authToken', data.access_token);
        onLogin({
          ...data.user,
          isAuthenticated: true
        });
      } catch (err) {
        console.error('Error de registro:', err);
        setError(err.message || 'Error al conectar con el servidor');
      } finally {
        setLoading(false);
      }
    } else {
      // Validación de login
      if (!formData.username || !formData.password) {
        setError('Por favor completa todos los campos');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username: formData.username,
            password: formData.password
          })
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.message || 'Usuario o contraseña incorrectos');
        }

        const data = await response.json();
        localStorage.setItem('authToken', data.access_token);
        onLogin({
          ...data.user,
          isAuthenticated: true
        });
      } catch (err) {
        console.error('Error de login:', err);
        setError(err.message || 'Error al conectar con el servidor');
      } finally {
        setLoading(false);
      }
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

        {/* Formulario */}
        <div className="bg-gray-900 rounded-xl p-8 border border-gray-800 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            {isRegister ? 'Registrar Club' : 'Iniciar Sesión'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <>
                {/* Datos del Club */}
                <div className="border-b border-gray-800 pb-4 mb-4">
                  <h3 className="text-sm font-semibold text-blue-400 mb-3">Datos del Club</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">Nombre del Club *</label>
                      <div className="relative">
                        <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
                        <input
                          type="text"
                          name="clubName"
                          value={formData.clubName}
                          onChange={handleInputChange}
                          className="w-full pl-9 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Ej: Club Atlético Boca Juniors"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">Ubicación</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
                        <input
                          type="text"
                          name="clubLocation"
                          value={formData.clubLocation}
                          onChange={handleInputChange}
                          className="w-full pl-9 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Ej: Buenos Aires"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Datos del Entrenador */}
                <h3 className="text-sm font-semibold text-blue-400 mb-2">Datos del Administrador</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Nombre *</label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none"
                      placeholder="Nombre"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Apellido *</label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none"
                      placeholder="Apellido"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full pl-9 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="correo@ejemplo.com"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Datos de Cuenta */}
            {isRegister && <h3 className="text-sm font-semibold text-blue-400 mt-2">Credenciales de Acceso</h3>}
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Usuario *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ingresa tu usuario"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Contraseña *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full pl-9 pr-10 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Mínimo 6 caracteres"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Mensaje de error */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Botón */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  <span>{isRegister ? 'Creando Club...' : 'Iniciando sesión...'}</span>
                </>
              ) : (
                <span>{isRegister ? 'Registrar Club' : 'Iniciar Sesión'}</span>
              )}
            </button>
          </form>

          {/* Alternar vista */}
          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
              }}
              className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors"
            >
              {isRegister ? '¿Ya tienes una cuenta? Inicia Sesión' : '¿Quieres registrar un nuevo club? Regístrate aquí'}
            </button>
          </div>

          {/* Credenciales de ejemplo (solo en modo Login) */}
          {!isRegister && (
            <div className="mt-6 p-4 bg-gray-800/50 rounded-lg border border-gray-800">
              <h4 className="text-xs font-semibold text-gray-400 mb-2">Cuentas por defecto (Semilla):</h4>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between"><span className="text-gray-500">CT:</span><span className="text-gray-300">ct / ct123</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Deportista:</span><span className="text-gray-300">deportista / deportista123</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Admin:</span><span className="text-gray-300">admin / admin123</span></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
