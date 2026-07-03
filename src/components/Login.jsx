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
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '340px' }}>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
          <div style={{ width: '26px', height: '26px', background: 'linear-gradient(135deg, #5CF281, #3dd68c)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Activity size={14} style={{ color: '#0b0d0b' }} />
          </div>
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em', fontFamily: 'var(--font-serif)' }}>SportsPro</span>
        </div>

        {/* Card */}
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px 20px 16px' }}>
          <div style={{ marginBottom: '16px' }}>
            <h1 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', margin: 0, fontFamily: 'var(--font-serif)' }}>
              {isRegister ? 'Registrar Club' : 'Iniciar sesión'}
            </h1>
            <p style={{ fontSize: '11px', color: 'var(--text-faint)', marginTop: '2px', fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 300 }}>
              {isRegister ? 'Crea tu cuenta de entrenador' : 'Ingresa tus credenciales para continuar'}
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {isRegister && (
              <>
                {/* Datos del Club */}
                <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px', marginBottom: '4px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 500, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>Club</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-faint)', marginBottom: '3px' }}>Nombre del club *</label>
                      <div style={{ position: 'relative' }}>
                        <Building size={11} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                        <input type="text" name="clubName" value={formData.clubName} onChange={handleInputChange}
                          className="linear-input" style={{ paddingLeft: '26px' }} placeholder="Club Atlético..." />
                      </div>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-faint)', marginBottom: '3px' }}>Ubicación</label>
                      <div style={{ position: 'relative' }}>
                        <MapPin size={11} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                        <input type="text" name="clubLocation" value={formData.clubLocation} onChange={handleInputChange}
                          className="linear-input" style={{ paddingLeft: '26px' }} placeholder="Buenos Aires" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Admin */}
                <div style={{ fontSize: '10px', fontWeight: 500, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '2px' }}>Administrador</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-faint)', marginBottom: '3px' }}>Nombre *</label>
                    <input type="text" name="firstName" value={formData.firstName} onChange={handleInputChange}
                      className="linear-input" placeholder="Juan" />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-faint)', marginBottom: '3px' }}>Apellido *</label>
                    <input type="text" name="lastName" value={formData.lastName} onChange={handleInputChange}
                      className="linear-input" placeholder="García" />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-faint)', marginBottom: '3px' }}>Email *</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={11} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                    <input type="email" name="email" value={formData.email} onChange={handleInputChange}
                      className="linear-input" style={{ paddingLeft: '26px' }} placeholder="correo@ejemplo.com" />
                  </div>
                </div>

                <div style={{ fontSize: '10px', fontWeight: 500, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '2px' }}>Credenciales</div>
              </>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-faint)', marginBottom: '3px' }}>Usuario *</label>
              <div style={{ position: 'relative' }}>
                <User size={11} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                <input type="text" name="username" value={formData.username} onChange={handleInputChange}
                  className="linear-input" style={{ paddingLeft: '26px' }} placeholder="tu_usuario" />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-faint)', marginBottom: '3px' }}>Contraseña *</label>
              <div style={{ position: 'relative' }}>
                <Lock size={11} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleInputChange}
                  className="linear-input" style={{ paddingLeft: '26px', paddingRight: '30px' }} placeholder="Mínimo 6 caracteres" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-faint)', display: 'flex', alignItems: 'center' }}>
                  {showPassword ? <EyeOff size={11} /> : <Eye size={11} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{ background: 'rgba(229,83,75,0.08)', border: '1px solid rgba(229,83,75,0.2)', borderRadius: 'var(--radius)', padding: '6px 10px' }}>
                <p style={{ fontSize: '11px', color: 'var(--danger)', margin: 0 }}>{error}</p>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: '4px', padding: '8px', opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
              {loading ? (
                <><Loader2 size={12} className="animate-spin" /><span>{isRegister ? 'Creando club...' : 'Iniciando...'}</span></>
              ) : (
                <span>{isRegister ? 'Registrar Club' : 'Iniciar Sesión'}</span>
              )}
            </button>
          </form>

          <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
            <button onClick={() => { setIsRegister(!isRegister); setError(''); }}
              style={{ fontSize: '11px', color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer' }}>
              {isRegister ? '¿Ya tenés cuenta? Iniciá sesión' : '¿Registrar un nuevo club?'}
            </button>
          </div>

          {!isRegister && (
            <div style={{ marginTop: '10px', padding: '8px 10px', background: 'var(--bg-overlay)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-faint)', fontWeight: 500, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Cuentas de prueba</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {[['CT', 'ct / ct123'], ['Deportista', 'deportista / deportista123'], ['Admin', 'admin / admin123']].map(([rol, cred]) => (
                  <div key={rol} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                    <span style={{ color: 'var(--text-faint)' }}>{rol}</span>
                    <span style={{ color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: '10px' }}>{cred}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <p style={{ textAlign: 'center', fontSize: '10px', color: 'var(--text-faint)', marginTop: '14px' }}>
          Sistema de Análisis Deportivo
        </p>
      </div>
    </div>
  );
};

export default Login;



