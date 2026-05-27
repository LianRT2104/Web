import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import Favorites from './pages/Favorites';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import Admin from './pages/Admin';

const API_BASE_URL = 'http://localhost:3000';

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [walletBalance, setWalletBalance] = useState(150.0);
  const [userLibraries, setUserLibraries] = useState(() => {
    const saved = localStorage.getItem('userLibraries');
    return saved ? JSON.parse(saved) : {};
  });
  const [notifications, setNotifications] = useState([]);

  // Notificaciones
  const showNotification = (message, type = 'success') => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 2500);
  };

  // Cambiar tema
  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Cargar billetera (Wallet) cuando el usuario cambia
  useEffect(() => {
    if (currentUser) {
      const wallets = JSON.parse(localStorage.getItem('userWallets') || '{}');
      if (wallets[currentUser.email] === undefined) {
        wallets[currentUser.email] = 150.0; // Saldo inicial
        localStorage.setItem('userWallets', JSON.stringify(wallets));
      }
      setWalletBalance(wallets[currentUser.email]);
      
      // Cargar carrito de compras desde el microservicio
      fetch(`${API_BASE_URL}/cart/${currentUser.email}`)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setCart(data);
        })
        .catch((err) => {
          console.error("Error al cargar carrito del microservicio:", err);
          // Fallback a localStorage
          const savedCart = localStorage.getItem('cart');
          if (savedCart) setCart(JSON.parse(savedCart));
        });

      // Cargar favoritos desde el microservicio
      fetch(`${API_BASE_URL}/favorites/${currentUser.email}`)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setFavorites(data);
        })
        .catch((err) => {
          console.error("Error al cargar favoritos del microservicio:", err);
          // Fallback a localStorage
          const savedFavs = localStorage.getItem('favorites');
          if (savedFavs) setFavorites(JSON.parse(savedFavs));
        });
    } else {
      // Usuario deslogueado: cargar de localStorage
      const savedCart = localStorage.getItem('cart');
      setCart(savedCart ? JSON.parse(savedCart) : []);

      const savedFavs = localStorage.getItem('favorites');
      setFavorites(savedFavs ? JSON.parse(savedFavs) : []);
      setWalletBalance(0);
    }
  }, [currentUser]);

  // Sincronizar cambios en carrito con local y backend
  const updateCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));

    if (currentUser) {
      fetch(`${API_BASE_URL}/cart/${currentUser.email}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: newCart }),
      }).catch((err) => console.error("Error al sincronizar carrito:", err));
    }
  };

  // Sincronizar cambios en favoritos con local y backend
  const updateFavorites = (newFavs) => {
    setFavorites(newFavs);
    localStorage.setItem('favorites', JSON.stringify(newFavs));

    if (currentUser) {
      fetch(`${API_BASE_URL}/favorites/${currentUser.email}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: newFavs }),
      }).catch((err) => console.error("Error al sincronizar favoritos:", err));
    }
  };

  // Gestión de Billetera (Wallet)
  const updateWallet = (newBalance) => {
    if (currentUser) {
      const wallets = JSON.parse(localStorage.getItem('userWallets') || '{}');
      wallets[currentUser.email] = newBalance;
      localStorage.setItem('userWallets', JSON.stringify(wallets));
      setWalletBalance(newBalance);
    }
  };

  // Sincronizar librerías en localStorage
  const updateLibraries = (newLibraries) => {
    setUserLibraries(newLibraries);
    localStorage.setItem('userLibraries', JSON.stringify(newLibraries));
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
    showNotification('Sesión cerrada con éxito', 'info');
  };

  return (
    <Router>
      <div className="app-container">
        <Navbar
          currentUser={currentUser}
          cartCount={cart.reduce((sum, item) => sum + item.cantidad, 0)}
          walletBalance={walletBalance}
          theme={theme}
          toggleTheme={toggleTheme}
          handleLogout={handleLogout}
        />

        <main style={{ minHeight: 'calc(100vh - 160px)' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/catalogo"
              element={
                <Catalog
                  cart={cart}
                  updateCart={updateCart}
                  favorites={favorites}
                  updateFavorites={updateFavorites}
                  showNotification={showNotification}
                />
              }
            />
            <Route
              path="/favoritos"
              element={
                <Favorites
                  favorites={favorites}
                  updateFavorites={updateFavorites}
                  cart={cart}
                  updateCart={updateCart}
                  showNotification={showNotification}
                />
              }
            />
            <Route
              path="/carrito"
              element={
                <Cart
                  cart={cart}
                  updateCart={updateCart}
                  currentUser={currentUser}
                  walletBalance={walletBalance}
                  updateWallet={updateWallet}
                  userLibraries={userLibraries}
                  updateLibraries={updateLibraries}
                  showNotification={showNotification}
                />
              }
            />
            <Route
              path="/login"
              element={
                currentUser ? (
                  <Navigate to="/" replace />
                ) : (
                  <Login
                    setCurrentUser={setCurrentUser}
                    showNotification={showNotification}
                  />
                )
              }
            />
            <Route
              path="/registro"
              element={
                currentUser ? (
                  <Navigate to="/" replace />
                ) : (
                  <Register
                    setCurrentUser={setCurrentUser}
                    showNotification={showNotification}
                  />
                )
              }
            />
            <Route
              path="/admin"
              element={
                currentUser && currentUser.isAdmin ? (
                  <Admin showNotification={showNotification} />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />

        {/* Notificaciones flotantes */}
        <div className="notification-container">
          {notifications.map((n) => (
            <div key={n.id} className={`notification notification-${n.type}`}>
              <i
                className={`fas ${
                  n.type === 'success'
                    ? 'fa-check-circle'
                    : n.type === 'error'
                    ? 'fa-times-circle'
                    : 'fa-info-circle'
                }`}
              ></i>
              {n.message}
            </div>
          ))}
        </div>
      </div>
    </Router>
  );
}

export default App;
