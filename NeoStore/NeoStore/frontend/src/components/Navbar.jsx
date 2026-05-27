import React from 'react';
import { NavLink, Link } from 'react-router-dom';

function Navbar({ currentUser, cartCount, walletBalance, theme, toggleTheme, handleLogout }) {
  return (
    <header>
      <Link to="/" className="logo" style={{ textDecoration: 'none' }}>
        <i className="fas fa-gamepad"></i> NeoStore-Pro
      </Link>
      
      <nav className="nav-menu">
        <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''}>Inicio</NavLink>
        <NavLink to="/catalogo" className={({ isActive }) => isActive ? 'active' : ''}>Catálogo</NavLink>
        <NavLink to="/favoritos" className={({ isActive }) => isActive ? 'active' : ''}>Favoritos</NavLink>
        {currentUser && currentUser.isAdmin && (
          <NavLink to="/admin" className={({ isActive }) => isActive ? 'active' : ''}>Administrar</NavLink>
        )}
      </nav>
      
      <div className="nav-icons">
        <button className="icon-btn" onClick={toggleTheme} title="Cambiar Tema">
          <i className={`fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
        </button>
        
        <Link to="/carrito" className="icon-btn" title="Carrito" style={{ textDecoration: 'none' }}>
          <i className="fas fa-shopping-cart"></i>
          {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
        </Link>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          {currentUser ? (
            <>
              <span id="user-greeting">
                👋 {currentUser.nombre} 
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '10px' }}>
                  Wallet: <strong style={{ color: 'var(--accent-light)' }}>${walletBalance.toFixed(2)}</strong>
                </span>
              </span>
              <button onClick={handleLogout} id="logout-btn">
                <i className="fas fa-sign-out-alt"></i> Salir
              </button>
            </>
          ) : (
            <Link to="/login" className="login-btn">
              <i className="fas fa-user"></i> Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
