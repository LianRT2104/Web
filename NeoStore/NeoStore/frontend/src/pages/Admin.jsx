import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:3000';

function Admin({ showNotification }) {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  
  // Estado para el formulario de Añadir / Editar
  const [editingGameId, setEditingGameId] = useState(null);
  const [formName, setFormName] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formImg, setFormImg] = useState('');
  const [formRating, setFormRating] = useState(5);
  const [formPlatforms, setFormPlatforms] = useState({
    ps4: false,
    ps5: false,
    xbox: false,
    pc: false
  });

  // Cargar lista de juegos
  const loadGames = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/catalog/games`);
      if (response.ok) {
        const data = await response.json();
        setGames(data);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar juegos en panel admin:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGames();
  }, []);

  // Calcular métricas
  const totalGames = games.length;
  const avgPrice = totalGames > 0 ? games.reduce((sum, g) => sum + g.precio, 0) / totalGames : 0;
  const platformCounts = games.reduce(
    (acc, g) => {
      g.plataforma.forEach((p) => {
        if (acc[p] !== undefined) acc[p]++;
      });
      return acc;
    },
    { ps4: 0, ps5: 0, xbox: 0, pc: 0 }
  );

  // Abrir modal para añadir juego nuevo
  const handleAddClick = () => {
    setEditingGameId(null);
    setFormName('');
    setFormPrice('');
    setFormImg('');
    setFormRating(5);
    setFormPlatforms({
      ps4: false,
      ps5: false,
      xbox: false,
      pc: false
    });
    setShowModal(true);
  };

  // Abrir modal para editar juego existente
  const handleEditClick = (game) => {
    setEditingGameId(game.id);
    setFormName(game.nombre);
    setFormPrice(game.precio.toString());
    setFormImg(game.img);
    setFormRating(game.rating || 5);
    setFormPlatforms({
      ps4: game.plataforma.includes('ps4'),
      ps5: game.plataforma.includes('ps5'),
      xbox: game.plataforma.includes('xbox'),
      pc: game.plataforma.includes('pc')
    });
    setShowModal(true);
  };

  // Guardar Formulario (Creación o Edición)
  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (!formName.trim() || !formPrice) {
      showNotification('Nombre y precio son obligatorios', 'error');
      return;
    }

    const selectedPlatforms = Object.keys(formPlatforms).filter(key => formPlatforms[key]);
    if (selectedPlatforms.length === 0) {
      showNotification('Debes seleccionar al menos una plataforma', 'error');
      return;
    }

    const payload = {
      nombre: formName.trim(),
      precio: parseFloat(formPrice),
      img: formImg.trim() || 'https://via.placeholder.com/300x180?text=Game',
      rating: parseInt(formRating),
      plataforma: selectedPlatforms
    };

    try {
      let response;
      if (editingGameId) {
        // ACTUALIZAR (PUT)
        response = await fetch(`${API_BASE_URL}/catalog/games/${editingGameId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        // CREAR (POST)
        response = await fetch(`${API_BASE_URL}/catalog/games`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      if (response.ok) {
        showNotification(
          editingGameId ? '¡Videojuego actualizado con éxito!' : '¡Videojuego añadido con éxito!',
          'success'
        );
        setShowModal(false);
        loadGames();
      } else {
        const errorData = await response.json();
        showNotification(errorData.message || 'Error al procesar el videojuego', 'error');
      }
    } catch (error) {
      console.error('Error al guardar videojuego:', error);
      showNotification('Error al conectar con el servidor', 'error');
    }
  };

  // Eliminar videojuego (DELETE)
  const handleDeleteClick = async (gameId, gameName) => {
    if (!window.confirm(`¿Estás seguro de que deseas eliminar permanentemente "${gameName}"?`)) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/catalog/games/${gameId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        showNotification(`"${gameName}" eliminado correctamente del catálogo.`, 'info');
        loadGames();
      } else {
        showNotification('Error al intentar eliminar el videojuego', 'error');
      }
    } catch (error) {
      console.error('Error al eliminar juego:', error);
      showNotification('Error de red al conectar con el servidor', 'error');
    }
  };

  const handlePlatformCheckboxChange = (plat) => {
    setFormPlatforms(prev => ({
      ...prev,
      [plat]: !prev[plat]
    }));
  };

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      {/* CABECERA */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '35px', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h1 style={{
            background: 'linear-gradient(135deg, var(--accent-color), var(--accent-light))',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            marginBottom: '5px'
          }}>
            <i className="fas fa-cog"></i> Panel de Administración
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Gestión en tiempo real del catálogo de videojuegos (CRUD)</p>
        </div>

        <button onClick={handleAddClick} className="cta-btn" style={{ border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <i className="fas fa-plus"></i> Añadir Videojuego
        </button>
      </div>

      {/* TARJETAS DE MÉTRICAS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <i className="fas fa-gamepad" style={{ fontSize: '2.5rem', color: 'var(--accent-color)', opacity: 0.8 }}></i>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total en Catálogo</div>
            <strong style={{ fontSize: '1.8rem' }}>{totalGames}</strong>
          </div>
        </div>

        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <i className="fas fa-tags" style={{ fontSize: '2.5rem', color: 'var(--success)', opacity: 0.8 }}></i>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Precio Promedio</div>
            <strong style={{ fontSize: '1.8rem' }}>${avgPrice.toFixed(2)}</strong>
          </div>
        </div>

        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <i className="fas fa-desktop" style={{ fontSize: '2.5rem', color: 'var(--accent-light)', opacity: 0.8 }}></i>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Plataformas (PC / Consola)</div>
            <div style={{ display: 'flex', gap: '8px', fontSize: '0.8rem', marginTop: '4px' }}>
              <span className="badge ps5" style={{ fontSize: '0.7rem' }}>PS5: {platformCounts.ps5}</span>
              <span className="badge xbox" style={{ fontSize: '0.7rem' }}>Xbox: {platformCounts.xbox}</span>
              <span className="badge pc" style={{ fontSize: '0.7rem' }}>PC: {platformCounts.pc}</span>
            </div>
          </div>
        </div>
      </div>

      {/* TABLA CRUD */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: '3rem', color: 'var(--accent-color)' }}></i>
          <p style={{ marginTop: '15px' }}>Cargando catálogo...</p>
        </div>
      ) : games.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--card-bg)', borderRadius: '15px', border: '1px solid var(--border-color)' }}>
          <i className="fas fa-folder-open" style={{ fontSize: '70px', opacity: 0.3, marginBottom: '15px' }}></i>
          <h2>No hay juegos en la base de datos</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '5px' }}>Comienza añadiendo un juego con el botón superior.</p>
        </div>
      ) : (
        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '15px', overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'var(--secondary-bg)', borderBottom: '1px solid var(--border-color)', fontWeight: 'bold' }}>
                  <th style={{ padding: '15px 20px' }}>Imagen</th>
                  <th style={{ padding: '15px 20px' }}>Nombre</th>
                  <th style={{ padding: '15px 20px' }}>Precio</th>
                  <th style={{ padding: '15px 20px' }}>Plataformas</th>
                  <th style={{ padding: '15px 20px' }}>Rating</th>
                  <th style={{ padding: '15px 20px', textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {games.map((game) => (
                  <tr key={game.id} style={{ borderBottom: '1px solid var(--border-color)', verticalAlign: 'middle' }} className="admin-table-row">
                    <td style={{ padding: '12px 20px' }}>
                      <img
                        src={game.img}
                        alt={game.nombre}
                        style={{ width: '65px', height: '40px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--border-color)' }}
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/65x40?text=Game'; }}
                      />
                    </td>
                    <td style={{ padding: '12px 20px', fontWeight: '600' }}>{game.nombre}</td>
                    <td style={{ padding: '12px 20px', fontWeight: 'bold', color: 'var(--accent-light)' }}>${game.precio.toFixed(2)}</td>
                    <td style={{ padding: '12px 20px' }}>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {game.plataforma.map((p) => (
                          <span key={p} className={`badge ${p}`} style={{ fontSize: '0.65rem', padding: '2px 6px' }}>{p}</span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: '12px 20px', color: '#fbbf24' }}>
                      {[...Array(game.rating || 5)].map((_, i) => (
                        <i key={i} className="fas fa-star" style={{ fontSize: '0.75rem', marginRight: '1px' }}></i>
                      ))}
                    </td>
                    <td style={{ padding: '12px 20px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button
                          onClick={() => handleEditClick(game)}
                          style={{ background: 'var(--secondary-bg)', border: '1px solid var(--border-color)', color: 'var(--text-color)', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}
                        >
                          <i className="fas fa-edit" style={{ color: 'var(--accent-color)' }}></i> Editar
                        </button>
                        <button
                          onClick={() => handleDeleteClick(game.id, game.nombre)}
                          style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}
                        >
                          <i className="fas fa-trash"></i> Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FORM MODAL (AÑADIR / EDITAR) */}
      <div className={`checkout-modal ${showModal ? 'show' : ''}`}>
        <div className="checkout-content" style={{ maxWidth: '500px' }}>
          <div className="checkout-header">
            <h2>{editingGameId ? 'Editar Videojuego' : 'Añadir Nuevo Videojuego'}</h2>
            <button className="close-checkout" onClick={() => setShowModal(false)}>&times;</button>
          </div>

          <form onSubmit={handleFormSubmit}>
            <div className="form-group">
              <label><i className="fas fa-heading"></i> Nombre del Videojuego</label>
              <input
                type="text"
                placeholder="Ej. Elden Ring"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label><i className="fas fa-dollar-sign"></i> Precio (USD)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="Ej. 59.99"
                value={formPrice}
                onChange={(e) => setFormPrice(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label><i className="fas fa-image"></i> URL de Portada (Imagen)</label>
              <input
                type="url"
                placeholder="https://ejemplo.com/portada.jpg"
                value={formImg}
                onChange={(e) => setFormImg(e.target.value)}
              />
              {formImg && (
                <div style={{ marginTop: '10px', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px' }}>Vista Previa de Portada:</span>
                  <img
                    src={formImg}
                    alt="Previsualización"
                    style={{ width: '120px', height: '70px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-color)' }}
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/120x70?text=Invalid+URL'; }}
                  />
                </div>
              )}
            </div>

            <div className="form-group">
              <label><i className="fas fa-star" style={{ color: '#fbbf24' }}></i> Calificación</label>
              <select
                className="sort-select"
                style={{ width: '100%', borderRadius: '8px' }}
                value={formRating}
                onChange={(e) => setFormRating(Number(e.target.value))}
              >
                <option value="5">⭐⭐⭐⭐⭐ (5 Estrellas)</option>
                <option value="4">⭐⭐⭐⭐ (4 Estrellas)</option>
                <option value="3">⭐⭐⭐ (3 Estrellas)</option>
                <option value="2">⭐⭐ (2 Estrellas)</option>
                <option value="1">⭐ (1 Estrella)</option>
              </select>
            </div>

            <div className="form-group">
              <label><i className="fas fa-gamepad"></i> Plataformas Soportadas</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', padding: '10px 5px' }}>
                <label className="filter-checkbox" style={{ fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={formPlatforms.ps4}
                    onChange={() => handlePlatformCheckboxChange('ps4')}
                  />
                  PS4
                </label>
                <label className="filter-checkbox" style={{ fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={formPlatforms.ps5}
                    onChange={() => handlePlatformCheckboxChange('ps5')}
                  />
                  PS5
                </label>
                <label className="filter-checkbox" style={{ fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={formPlatforms.xbox}
                    onChange={() => handlePlatformCheckboxChange('xbox')}
                  />
                  Xbox
                </label>
                <label className="filter-checkbox" style={{ fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={formPlatforms.pc}
                    onChange={() => handlePlatformCheckboxChange('pc')}
                  />
                  PC
                </label>
              </div>
            </div>

            <div className="checkout-footer" style={{ marginTop: '25px' }}>
              <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button type="submit" className="btn-primary">{editingGameId ? 'Guardar Cambios' : 'Registrar Juego'}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Admin;
