import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:3000';

function Login({ setCurrentUser, showNotification }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Auto-cargar usuario recordado
  useEffect(() => {
    const remembered = localStorage.getItem('rememberedUser');
    if (remembered) {
      setEmail(remembered);
      setRememberMe(true);
    }
  }, []);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setEmailError('');
    setPasswordError('');

    if (!email) {
      setEmailError('Por favor introduce tu correo electrónico');
      return;
    }
    if (!password) {
      setPasswordError('Por favor introduce tu contraseña');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        showNotification(data.message || 'Error en las credenciales', 'error');
        return;
      }

      // Login exitoso
      const user = {
        email: data.user.email,
        nombre: data.user.nombre || email.split('@')[0],
        fecha: new Date().toISOString(),
        isAdmin: data.user.isAdmin || false
      };

      // Guardar en local y state global
      localStorage.setItem('currentUser', JSON.stringify(user));
      setCurrentUser(user);

      if (rememberMe) {
        localStorage.setItem('rememberedUser', email);
      } else {
        localStorage.removeItem('rememberedUser');
      }

      showNotification('¡Inicio de sesión exitoso! Redirigiendo...', 'success');
      
      setTimeout(() => {
        navigate('/');
      }, 1200);
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      // Fallback a login local si el docker no estuviera levantado temporalmente
      if ((email === 'admin' || email === 'admin@neostore.com') && password === 'admin') {
        const user = {
          email: 'admin@neostore.com',
          nombre: 'Administrador',
          fecha: new Date().toISOString(),
          isAdmin: true
        };
        localStorage.setItem('currentUser', JSON.stringify(user));
        setCurrentUser(user);
        
        if (rememberMe) {
          localStorage.setItem('rememberedUser', email);
        } else {
          localStorage.removeItem('rememberedUser');
        }
        
        showNotification('Sesión iniciada de forma local', 'success');
        setTimeout(() => { navigate('/'); }, 1200);
      } else {
        showNotification('Error al conectar con el servidor de autenticación', 'error');
      }
    }
  };

  return (
    <div className="auth-container">
      {/* Elementos decorativos animados */}
      <div className="auth-decoration">
        <i className="fas fa-gamepad floating-icon"></i>
        <i className="fas fa-ghost floating-icon"></i>
        <i className="fas fa-vr-cardboard floating-icon"></i>
      </div>

      <div className="auth-card">
        <div className="auth-header">
          <i className="fas fa-gamepad" style={{ fontSize: '50px', color: 'var(--accent-color)', marginBottom: '15px' }}></i>
          <h1>Bienvenido</h1>
          <p>Inicia sesión para acceder a tu cuenta de NeoStore-Pro</p>
        </div>

        <form onSubmit={handleLoginSubmit}>
          <div className="form-group">
            <label><i className="fas fa-envelope"></i> Correo Electrónico</label>
            <input
              type="email"
              placeholder="ejemplo@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {emailError && <span className="error-message">{emailError}</span>}
          </div>

          <div className="form-group">
            <label><i className="fas fa-lock"></i> Contraseña</label>
            <div className="password-input">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                style={{ border: 'none', background: 'none', cursor: 'pointer' }}
              >
                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
            {passwordError && <span className="error-message">{passwordError}</span>}
          </div>

          <div className="form-options">
            <label className="remember-me">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Recordarme
            </label>
            <a href="#forgot" onClick={(e) => { e.preventDefault(); showNotification('Función de recuperación no disponible', 'info'); }} className="forgot-password">
              ¿Olvidaste tu contraseña?
            </a>
          </div>

          <button type="submit" className="submit-btn" style={{ width: '100%' }}>
            <i className="fas fa-arrow-right" style={{ marginRight: '10px' }}></i> Iniciar Sesión
          </button>
        </form>

        <div className="divider">
          <span>¿Nuevo en NeoStore-Pro?</span>
        </div>

        <div className="register-link">
          <Link to="/registro">
            <i className="fas fa-user-plus" style={{ marginRight: '8px' }}></i> Crear una cuenta nueva
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
