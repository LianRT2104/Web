import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:3000';

function Register({ setCurrentUser, showNotification }) {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [nombreError, setNombreError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setNombreError('');
    setEmailError('');
    setPasswordError('');
    setConfirmPasswordError('');

    let isValid = true;

    if (!nombre) {
      setNombreError('Por favor introduce tu nombre');
      isValid = false;
    }
    if (!email) {
      setEmailError('Por favor introduce tu correo electrónico');
      isValid = false;
    }
    if (!password) {
      setPasswordError('Por favor introduce tu contraseña');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('La contraseña debe tener al menos 6 caracteres');
      isValid = false;
    }
    if (password !== confirmPassword) {
      setConfirmPasswordError('Las contraseñas no coinciden');
      isValid = false;
    }

    if (!isValid) return;

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        showNotification(data.message || 'Error al registrar usuario', 'error');
        return;
      }

      // Registro local en localStorage como backup
      const localUsers = JSON.parse(localStorage.getItem('users') || '{}');
      localUsers[email] = { nombre, password };
      localStorage.setItem('users', JSON.stringify(localUsers));

      // Inicializar saldo de billetera
      const wallets = JSON.parse(localStorage.getItem('userWallets') || '{}');
      wallets[email] = 150.0;
      localStorage.setItem('userWallets', JSON.stringify(wallets));

      showNotification('¡Registro exitoso! Ya puedes iniciar sesión.', 'success');
      
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (error) {
      console.error('Error al registrar usuario:', error);
      // Fallback local si no está el gateway listo
      const localUsers = JSON.parse(localStorage.getItem('users') || '{}');
      if (localUsers[email]) {
        showNotification('El usuario ya existe de forma local', 'error');
      } else {
        localUsers[email] = { nombre, password };
        localStorage.setItem('users', JSON.stringify(localUsers));

        const wallets = JSON.parse(localStorage.getItem('userWallets') || '{}');
        wallets[email] = 150.0;
        localStorage.setItem('userWallets', JSON.stringify(wallets));

        showNotification('Registro completado localmente', 'success');
        setTimeout(() => { navigate('/login'); }, 1500);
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
          <i className="fas fa-user-plus" style={{ fontSize: '50px', color: 'var(--accent-color)', marginBottom: '15px' }}></i>
          <h1>Crear Cuenta</h1>
          <p>Regístrate gratis para obtener saldo virtual y comprar juegos</p>
        </div>

        <form onSubmit={handleRegisterSubmit}>
          <div className="form-group">
            <label><i className="fas fa-user"></i> Nombre Completo</label>
            <input
              type="text"
              placeholder="Tu nombre completo"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
            {nombreError && <span className="error-message">{nombreError}</span>}
          </div>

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
                placeholder="Mínimo 6 caracteres"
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

          <div className="form-group">
            <label><i className="fas fa-lock"></i> Confirmar Contraseña</label>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Repite tu contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            {confirmPasswordError && <span className="error-message">{confirmPasswordError}</span>}
          </div>

          <button type="submit" className="submit-btn" style={{ width: '100%' }}>
            <i className="fas fa-user-plus" style={{ marginRight: '10px' }}></i> Crear Cuenta Nueva
          </button>
        </form>

        <div className="divider">
          <span>¿Ya tienes una cuenta?</span>
        </div>

        <div className="register-link">
          <Link to="/login">
            <i className="fas fa-sign-in-alt" style={{ marginRight: '8px' }}></i> Iniciar Sesión
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
