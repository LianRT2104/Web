import React from 'react';
import { useNavigate } from 'react-router-dom';

function Favorites({ favorites, updateFavorites, cart, updateCart, showNotification }) {
  const navigate = useNavigate();

  // Eliminar de favoritos
  const handleRemoveFavorite = (juegoId) => {
    const newFavs = favorites.filter((f) => f.id !== juegoId);
    updateFavorites(newFavs);
    showNotification('Eliminado de favoritos', 'info');
  };

  // Agregar al carrito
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

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{
          background: 'linear-gradient(135deg, var(--accent-color), var(--accent-light))',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          marginBottom: '10px'
        }}>
          <i className="fas fa-heart"></i> Tus Videojuegos Favoritos
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Los títulos que has marcado para seguir de cerca</p>
      </div>

      {favorites.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          background: 'var(--card-bg)',
          borderRadius: '15px',
          border: '1px solid var(--border-color)'
        }}>
          <i className="far fa-heart" style={{ fontSize: '80px', marginBottom: '20px', opacity: 0.3, color: 'var(--accent-color)' }}></i>
          <h2>Aún no tienes favoritos</h2>
          <p style={{ color: 'var(--text-muted)', margin: '15px 0 25px 0' }}>Explora nuestro catálogo y marca tus juegos preferidos con el icono del corazón.</p>
          <button onClick={() => navigate('/catalogo')} className="cta-btn" style={{ border: 'none', cursor: 'pointer' }}>
            Explorar Catálogo
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {favorites.map((game) => (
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
                <h3 className="product-title" style={{ minHeight: '44px' }}>{game.nombre}</h3>
                <div className="product-price">${game.precio.toFixed(2)}</div>
                
                <div className="action-buttons">
                  <button
                    className="favorite-btn"
                    onClick={() => handleRemoveFavorite(game.id)}
                    title="Quitar de favoritos"
                    style={{ background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                  >
                    <i className="fas fa-heart"></i>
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
          ))}
        </div>
      )}
    </div>
  );
}

export default Favorites;
