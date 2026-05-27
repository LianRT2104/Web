import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:3000';

function Cart({
  cart,
  updateCart,
  currentUser,
  walletBalance,
  updateWallet,
  userLibraries,
  updateLibraries,
  showNotification,
}) {
  const navigate = useNavigate();
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [purchasedGames, setPurchasedGames] = useState([]);

  // Calcular subtotal
  const subtotal = cart.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
  const discount = subtotal > 100 ? subtotal * 0.1 : 0; // 10% descuento en compras > $100
  const total = subtotal - discount;

  // Modificar cantidad
  const handleQtyChange = (itemId, change) => {
    const newCart = cart
      .map((item) => {
        if (item.id === itemId) {
          const newQty = item.cantidad + change;
          return { ...item, cantidad: newQty };
        }
        return item;
      })
      .filter((item) => item.cantidad > 0);
    updateCart(newCart);
  };

  // Remover item
  const handleRemoveItem = (itemId) => {
    const newCart = cart.filter((item) => item.id !== itemId);
    updateCart(newCart);
    showNotification('Juego eliminado del carrito', 'info');
  };

  // Iniciar Checkout
  const handleCheckoutClick = () => {
    if (!currentUser) {
      showNotification('Debes iniciar sesión para proceder al pago', 'error');
      navigate('/login');
      return;
    }

    if (walletBalance < total) {
      showNotification('Saldo insuficiente en tu billetera digital', 'error');
      return;
    }

    setShowCheckoutModal(true);
  };

  // Confirmar compra
  const handleConfirmPurchase = () => {
    const newBalance = walletBalance - total;
    
    // Decrementar wallet balance
    updateWallet(newBalance);

    // Agregar juegos a la biblioteca
    const currentLib = userLibraries[currentUser.email] || [];
    const addedGames = cart.map((item) => ({
      id: item.id,
      nombre: item.nombre,
      img: item.img || item.imagen,
      adquirido: new Date().toLocaleDateString(),
    }));

    // Evitar duplicados en la biblioteca
    const updatedLib = [...currentLib];
    addedGames.forEach((game) => {
      if (!updatedLib.some((g) => g.id === game.id)) {
        updatedLib.push(game);
      }
    });

    const newLibraries = {
      ...userLibraries,
      [currentUser.email]: updatedLib,
    };
    updateLibraries(newLibraries);

    // Guardar para pantalla de éxito
    setPurchasedGames(cart);
    setPurchaseSuccess(true);

    // Vaciar carrito
    updateCart([]);
    if (currentUser) {
      fetch(`${API_BASE_URL}/cart/${currentUser.email}/clear`, {
        method: 'POST',
      }).catch((err) => console.error("Error al vaciar carrito en backend:", err));
    }

    setShowCheckoutModal(false);
    showNotification('¡Compra realizada con éxito!', 'success');
  };

  const handlePlayGame = (gameName) => {
    showNotification(`¡Iniciando ${gameName}! Que te diviertas.`, 'success');
  };

  // Biblioteca del usuario actual
  const userGames = currentUser ? userLibraries[currentUser.email] || [] : [];

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      {purchaseSuccess ? (
        /* PANTALLA DE ÉXITO */
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          background: 'var(--card-bg)',
          borderRadius: '20px',
          border: '1px solid var(--border-color)',
          maxWidth: '700px',
          margin: '0 auto'
        }}>
          <i className="fas fa-check-circle" style={{ fontSize: '90px', color: 'var(--success)', marginBottom: '20px' }}></i>
          <h1 style={{ color: 'var(--success)' }}>¡Compra Completada!</h1>
          <p style={{ margin: '15px 0 30px 0', color: 'var(--text-muted)' }}>
            Se descontaron <strong>${total.toFixed(2)}</strong> de tu wallet.
            Tu nuevo saldo es <strong style={{ color: 'var(--accent-light)' }}>${walletBalance.toFixed(2)}</strong>.
          </p>

          <h3 style={{ marginBottom: '20px', color: 'var(--accent-color)' }}>Juegos añadidos a tu biblioteca:</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', marginBottom: '35px' }}>
            {purchasedGames.map((game) => (
              <div key={game.id} style={{ background: 'var(--secondary-bg)', padding: '15px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                <img
                  src={game.img || game.imagen}
                  alt={game.nombre}
                  style={{ width: '100%', height: '90px', objectFit: 'cover', borderRadius: '6px', marginBottom: '10px' }}
                />
                <div style={{ fontWeight: 'bold', fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {game.nombre}
                </div>
                <button
                  onClick={() => handlePlayGame(game.nombre)}
                  className="play-btn"
                  style={{ marginTop: '10px', fontSize: '0.75rem', padding: '6px' }}
                >
                  <i className="fas fa-play"></i> Jugar
                </button>
              </div>
            ))}
          </div>

          <button onClick={() => setPurchaseSuccess(false)} className="cta-btn" style={{ border: 'none', cursor: 'pointer' }}>
            Volver a la Tienda
          </button>
        </div>
      ) : (
        /* VISTA PRINCIPAL DEL CARRITO */
        <div className="cart-main">
          <div className="cart-header-section">
            <h1><i className="fas fa-shopping-cart"></i> Carrito de Compras</h1>
            <p>Gestiona tus compras e inicia el pago mediante tu billetera digital</p>
          </div>

          {cart.length === 0 ? (
            <div className="empty-cart" style={{
              textAlign: 'center',
              padding: '60px 20px',
              background: 'var(--card-bg)',
              borderRadius: '15px',
              border: '1px solid var(--border-color)'
            }}>
              <i className="fas fa-shopping-basket"></i>
              <h2>Tu carrito está vacío</h2>
              <p style={{ color: 'var(--text-muted)', margin: '15px 0 25px 0' }}>¿No sabes qué comprar? Tenemos excelentes promociones esperándote.</p>
              <Link to="/catalogo" className="cta-btn">
                Explorar Catálogo
              </Link>
            </div>
          ) : (
            <div className="cart-layout">
              {/* TABLA DE PRODUCTOS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div className="cart-table-header">
                  <span>Videojuego</span>
                  <span style={{ textAlign: 'center' }}>Precio</span>
                  <span style={{ textAlign: 'center' }}>Cantidad</span>
                  <span style={{ textAlign: 'center' }}>Subtotal</span>
                  <span></span>
                </div>

                {cart.map((item) => (
                  <div key={item.id} className="cart-product-row" style={{ background: 'var(--card-bg)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                    <div className="col-product">
                      <img
                        src={item.img || item.imagen}
                        alt={item.nombre}
                        className="product-img-cart"
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/60x60?text=Game'; }}
                      />
                      <div>
                        <strong style={{ fontSize: '1rem' }}>{item.nombre}</strong>
                      </div>
                    </div>
                    
                    <div style={{ textAlign: 'center', fontWeight: 'bold' }}>
                      ${item.precio.toFixed(2)}
                    </div>
                    
                    <div className="qty-control" style={{ justifyContent: 'center' }}>
                      <button className="qty-btn" onClick={() => handleQtyChange(item.id, -1)}>-</button>
                      <span className="qty-value">{item.cantidad}</span>
                      <button className="qty-btn" onClick={() => handleQtyChange(item.id, 1)}>+</button>
                    </div>
                    
                    <div style={{ textAlign: 'center', fontWeight: 'bold', color: 'var(--accent-light)' }}>
                      ${(item.precio * item.cantidad).toFixed(2)}
                    </div>
                    
                    <div style={{ textAlign: 'right' }}>
                      <button className="remove-item-btn" onClick={() => handleRemoveItem(item.id)}>
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* RESUMEN DE COMPRA */}
              <div className="cart-summary">
                <h3>Resumen de Compra</h3>
                <div className="summary-details">
                  <div className="summary-row">
                    <span>Subtotal:</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="summary-row" style={{ color: 'var(--success)' }}>
                      <span>Descuento (10%):</span>
                      <span>-${discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="summary-row">
                    <span>Método de Pago:</span>
                    <span style={{ fontWeight: '500' }}>Wallet virtual</span>
                  </div>
                  
                  <div className="summary-row total">
                    <span>Total:</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>

                {currentUser ? (
                  <div style={{ padding: '15px', background: 'var(--secondary-bg)', borderRadius: '8px', marginBottom: '20px', border: '1px solid var(--border-color)', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <span>Tu Billetera:</span>
                      <strong>${walletBalance.toFixed(2)}</strong>
                    </div>
                    {walletBalance < total ? (
                      <span style={{ color: 'var(--danger)', fontWeight: 'bold' }}>Saldo insuficiente (-${(total - walletBalance).toFixed(2)})</span>
                    ) : (
                      <span style={{ color: 'var(--success)' }}>Saldo disponible para compra</span>
                    )}
                  </div>
                ) : (
                  <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', marginBottom: '20px', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--danger)', fontSize: '0.85rem', textAlign: 'center', fontWeight: 'bold' }}>
                    Debes iniciar sesión para pagar.
                  </div>
                )}

                <button
                  onClick={handleCheckoutClick}
                  className="btn-checkout"
                  disabled={currentUser && walletBalance < total}
                  style={{ opacity: currentUser && walletBalance < total ? 0.5 : 1, cursor: currentUser && walletBalance < total ? 'not-allowed' : 'pointer' }}
                >
                  <i className="fas fa-wallet"></i> Pagar con Wallet
                </button>
                
                <Link to="/catalogo" className="continue-shopping">
                  <i className="fas fa-arrow-left"></i> Seguir Comprando
                </Link>
              </div>
            </div>
          )}

          {/* BIBLIOTECA DEL USUARIO (SI TIENE JUEGOS) */}
          {currentUser && userGames.length > 0 && (
            <div className="library-section" style={{ marginTop: '60px', paddingTop: '40px', borderTop: '1px solid var(--border-color)' }}>
              <h2 style={{ color: 'var(--accent-color)', marginBottom: '10px' }}>
                <i className="fas fa-folder-open"></i> Mi Biblioteca ({userGames.length} juegos)
              </h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '25px' }}>Tus videojuegos adquiridos digitalmente listos para jugar</p>
              
              <div className="library-grid">
                {userGames.map((game) => (
                  <div key={game.id} className="library-card">
                    <img
                      src={game.img || 'https://via.placeholder.com/300x180?text=Game'}
                      alt={game.nombre}
                      style={{ width: '100%', height: '140px', objectFit: 'cover' }}
                      onError={(e) => { e.target.src = 'https://via.placeholder.com/300x180?text=Game'; }}
                    />
                    <div className="library-card-info">
                      <h3 style={{ fontSize: '1.1rem', marginBottom: '5px' }}>{game.nombre}</h3>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '15px' }}>Adquirido el: {game.adquirido}</div>
                      <button onClick={() => handlePlayGame(game.nombre)} className="play-btn">
                        <i className="fas fa-play"></i> Jugar Ahora
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* CONFIRMATION CHECKOUT MODAL */}
      <div className={`checkout-modal ${showCheckoutModal ? 'show' : ''}`}>
        <div className="checkout-content">
          <div className="checkout-header">
            <h2>Confirmar Compra</h2>
            <button className="close-checkout" onClick={() => setShowCheckoutModal(false)}>&times;</button>
          </div>
          
          <div className="payment-methods">
            <h3>Método de Pago Seleccionado</h3>
            <div className="payment-options">
              <div className="payment-option active">
                <i className="fas fa-wallet" style={{ color: 'var(--accent-color)', fontSize: '1.3rem' }}></i>
                <div>
                  <strong>Billetera Digital NeoStore (Wallet)</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Saldo actual: ${walletBalance.toFixed(2)}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="order-summary">
            <h3>Resumen del Pedido</h3>
            {cart.map((item) => (
              <div key={item.id} className="order-item">
                <span>{item.nombre} x {item.cantidad}</span>
                <span>${(item.precio * item.cantidad).toFixed(2)}</span>
              </div>
            ))}
            {discount > 0 && (
              <div className="order-item" style={{ color: 'var(--success)' }}>
                <span>Descuento de Compra</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="order-total">
              <span>Total a Descontar:</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="checkout-footer">
            <button className="btn-secondary" onClick={() => setShowCheckoutModal(false)}>Cancelar</button>
            <button className="btn-primary" onClick={handleConfirmPurchase}>Confirmar Pago</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;
