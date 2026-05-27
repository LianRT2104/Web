import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();
  const [activePlatform, setActivePlatform] = useState(null);

  const handlePlatformClick = (platform) => {
    if (platform === 'all') {
      navigate('/catalogo');
    } else {
      navigate(`/catalogo?platform=${platform}`);
    }
  };

  const platforms = [
    { id: 'all', name: 'Todos los Títulos', icon: 'fa-th' },
    { id: 'ps4', name: 'PlayStation 4', icon: 'fa-playstation' },
    { id: 'ps5', name: 'PlayStation 5', icon: 'fa-playstation' },
    { id: 'xbox', name: 'Xbox Series X/S', icon: 'fa-xbox' },
    { id: 'pc', name: 'PC Gaming', icon: 'fa-desktop' },
  ];

  return (
    <div className="home-container">
      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <h1>¡Bienvenido a NeoStore-Pro!</h1>
          <p>Los mejores videojuegos al mejor precio. Explora, filtra y compra tus títulos favoritos.</p>
          <button onClick={() => navigate('/catalogo')} className="cta-btn" style={{ border: 'none', cursor: 'pointer' }}>
            Ver Catálogo
          </button>
        </div>
      </section>

      {/* FILTROS ACORDEÓN */}
      <section className="filters-section" style={{ padding: '60px 0' }}>
        <div className="container">
          <h2><i className="fas fa-filter"></i> Explorar por Plataforma</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' }}>
            {platforms.map((platform) => (
              <button
                key={platform.id}
                className={`accordion ${activePlatform === platform.id ? 'active' : ''}`}
                onClick={() => handlePlatformClick(platform.id)}
                onMouseEnter={() => setActivePlatform(platform.id)}
                onMouseLeave={() => setActivePlatform(null)}
              >
                <span>
                  <i className={`fab ${platform.icon.startsWith('fa-play') || platform.icon.startsWith('fa-xbox') ? 'fab' : 'fas'} ${platform.icon}`} style={{ marginRight: '10px', color: 'var(--accent-color)' }}></i>
                  {platform.name}
                </span>
                <i className="fas fa-chevron-right" style={{ fontSize: '0.9rem', opacity: 0.7 }}></i>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
