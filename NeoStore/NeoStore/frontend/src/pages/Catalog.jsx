import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:3000';

function Catalog({ cart, updateCart, favorites, updateFavorites, showNotification }) {
  const location = useLocation();
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filteredGames, setFilteredGames] = useState([]);

  // Estados de Filtros
  const [search, setSearch] = useState('');
  const [platforms, setPlatforms] = useState({
    ps4: true,
    ps5: true,
    xbox: true,
    pc: true,
  });
  const [maxPrice, setMaxPrice] = useState(100);
  const [sortBy, setSortBy] = useState('default');

  // Cargar juegos desde el microservicio catalog-service (a través del API Gateway)
  useEffect(() => {
    fetch(`${API_BASE_URL}/catalog/games`)
      .then((res) => res.json())
      .then((data) => {
        setGames(data);
        setFilteredGames(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error al cargar catálogo:', err);
        setLoading(false);
      });
  }, []);

  // Escuchar query params para filtros iniciales desde el Home Accordion
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const plat = params.get('platform');
    if (plat && platforms[plat] !== undefined) {
      setPlatforms({
        ps4: plat === 'ps4',
        ps5: plat === 'ps5',
        xbox: plat === 'xbox',
        pc: plat === 'pc',
      });
    }
  }, [location.search]);

  // Aplicar filtros, búsqueda y orden
  useEffect(() => {
    let result = [...games];

    // Filtro por búsqueda
    if (search.trim()) {
      result = result.filter((g) =>
        g.nombre.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Filtro por plataformas
    result = result.filter((g) => {
      return g.plataforma.some((p) => platforms[p]);
    });

    // Filtro por precio
    result = result.filter((g) => g.precio <= maxPrice);

    // Ordenar
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.precio - b.precio);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.precio - a.precio);
    } else if (sortBy === 'name') {
      result.sort((a, b) => a.nombre.localeCompare(b.nombre));
    }

    setFilteredGames(result);
  }, [search, platforms, maxPrice, sortBy, games]);

  // Manejar plataforma checkbox
  const handlePlatformChange = (plat) => {
    setPlatforms((prev) => ({
      ...prev,
      [plat]: !prev[plat],
    }));
  };

  // Limpiar filtros
  const clearFilters = () => {
    setSearch('');
    setPlatforms({
      ps4: true,
      ps5: true,
      xbox: true,
      pc: true,
    });
    setMaxPrice(100);
    setSortBy('default');
  };

  // Carrito: Agregar Item
  const handleAddToCart = (juego) => {
    const existing = cart.find((item) => item.id === juego.id);
    let newCart;
    if (existing) {
      newCart = cart.map((item) =>
        item.id === juego.id ? { ...item, cantidad: item.cantidad + 1 } : item
      );
    } else {
      newCart = [...cart, { ...juego, cantidad: 1 }];
    }
    updateCart(newCart);
    showNotification(`${juego.nombre} agregado al carrito`, 'success');
  };

  // Favoritos: Alternar Item
  const handleToggleFavorite = (juego) => {
    const isFav = favorites.some((f) => f.id === juego.id);
    let newFavs;
    if (isFav) {
      newFavs = favorites.filter((f) => f.id !== juego.id);
      showNotification('Eliminado de favoritos', 'info');
    } else {
      newFavs = [...favorites, juego];
      showNotification(`${juego.nombre} agregado a favoritos`, 'success');
    }
    updateFavorites(newFavs);
  };

  return (
    <div className="catalog-container">
      {/* CABECERA DEL CATÁLOGO */}
      <section className="catalog-header">
        <div className="container">
          <div className="catalog-title">
            <h1><i className="fas fa-store"></i> Catálogo de Juegos</h1>
            <p>Encuentra tus títulos favoritos al mejor precio</p>
          </div>
          
          <div className="catalog-controls">
            <div className="search-box">
              <i className="fas fa-search"></i>
              <input
                type="text"
                placeholder="Buscar juego..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">Ordenar por</option>
              <option value="price-low">Precio: Menor a Mayor</option>
              <option value="price-high">Precio: Mayor a Menor</option>
              <option value="name">Nombre: A-Z</option>
            </select>
          </div>
        </div>
      </section>

      {/* DISEÑO DEL CONTENIDO */}
      <section className="catalog-main container">
        <div className="catalog-layout">
          {/* PANEL DE FILTROS A LA IZQUIERDA */}
          <aside className="filters-panel">
            <div className="filter-group">
              <h3><i className="fas fa-gamepad"></i> Plataforma</h3>
              <div className="filter-options">
                <label className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={platforms.ps4}
                    onChange={() => handlePlatformChange('ps4')}
                  />
                  PS4
                </label>
                <label className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={platforms.ps5}
                    onChange={() => handlePlatformChange('ps5')}
                  />
                  PS5
                </label>
                <label className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={platforms.xbox}
                    onChange={() => handlePlatformChange('xbox')}
                  />
                  Xbox
                </label>
                <label className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={platforms.pc}
                    onChange={() => handlePlatformChange('pc')}
                  />
                  PC
                </label>
              </div>
            </div>

            <div className="filter-group">
              <h3><i className="fas fa-dollar-sign"></i> Rango de Precio</h3>
              <div className="price-range">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                />
                <div className="price-values">
                  <span>$0</span>
                  <span style={{ fontWeight: 'bold', color: 'var(--accent-color)' }}>Hasta ${maxPrice}</span>
                  <span>$100</span>
                </div>
              </div>
            </div>

            <button className="clear-filters" onClick={clearFilters}>
              <i className="fas fa-times"></i> Limpiar Filtros
            </button>
          </aside>

          {/* CUADRÍCULA DE JUEGOS A LA DERECHA */}
          <main className="products-section">
            <div style={{ marginBottom: '20px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              {loading ? 'Cargando catálogo de videojuegos...' : `${filteredGames.length} juegos encontrados`}
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '100px 0' }}>
                <i className="fas fa-spinner fa-spin" style={{ fontSize: '3rem', color: 'var(--accent-color)' }}></i>
                <p style={{ marginTop: '15px' }}>Cargando catálogo...</p>
              </div>
            ) : filteredGames.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '100px 20px', background: 'var(--card-bg)', borderRadius: '15px', border: '1px solid var(--border-color)' }}>
                <i className="fas fa-search" style={{ fontSize: '4rem', opacity: 0.3, marginBottom: '15px' }}></i>
                <h2>No se encontraron juegos</h2>
                <p style={{ color: 'var(--text-muted)', marginTop: '5px' }}>Prueba modificando tus filtros o ingresando otro término de búsqueda.</p>
              </div>
            ) : (
              <div className="products-grid">
                {filteredGames.map((game) => {
                  const isFav = favorites.some((f) => f.id === game.id);
                  return (
                    <div key={game.id} className="product-card">
                      <img
                        src={game.img}
                        alt={game.nombre}
                        className="product-img"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/300x180?text=Game';
                        }}
                      />
                      <div className="product-info">
                        <div className="platform-badges">
                          {game.plataforma.map((p) => (
                            <span key={p} className={`badge ${p}`}>
                              {p}
                            </span>
                          ))}
                        </div>
                        <h3 className="product-title">{game.nombre}</h3>
                        <div className="rating">
                          {[...Array(5)].map((_, i) => (
                            <i
                              key={i}
                              className={`${i < game.rating ? 'fas' : 'far'} fa-star`}
                            ></i>
                          ))}
                        </div>
                        <div className="product-price">${game.precio.toFixed(2)}</div>
                        <div className="action-buttons">
                          <button
                            className="favorite-btn"
                            onClick={() => handleToggleFavorite(game)}
                            title={isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                          >
                            <i className={`${isFav ? 'fas' : 'far'} fa-heart`}></i>
                          </button>
                          <button
                            className="add-btn"
                            onClick={() => handleAddToCart(game)}
                          >
                            <i className="fas fa-cart-plus"></i> Agregar
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </section>
    </div>
  );
}

export default Catalog;
