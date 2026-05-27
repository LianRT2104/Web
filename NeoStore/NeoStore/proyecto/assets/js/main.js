/* ========================================
   NEO-STORE PRO - MAIN.JS (UNIFICADO)
   ======================================== */

// ======================== TEMA (THEME) ========================
document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        const html = document.documentElement;
        const savedTheme = localStorage.getItem('theme') || 'dark';
        html.setAttribute('data-theme', savedTheme);
        
        themeToggle.addEventListener('click', () => {
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            
            // Actualizar icono
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.className = newTheme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
            }
        });
    }
});

// ======================== VARIABLES GLOBALES ========================
let globalCart = [];
let globalFavorites = [];
let currentUser = null;

// ======================== CARRITO ========================
function loadCart() {
    const savedCart = localStorage.getItem('cart');
    globalCart = savedCart ? JSON.parse(savedCart) : [];
    updateCartCounters();
    return globalCart;
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(globalCart));
    updateCartCounters();
    window.dispatchEvent(new Event('cartUpdated'));
    // Actualizar UI del carrito si existe la función
    if (typeof renderCart === 'function') renderCart();
}

function updateCartCounters() {
    const totalItems = globalCart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    document.querySelectorAll('.cart-count, #cart-count, #cartCount').forEach(el => {
        if (el) el.textContent = totalItems;
    });
}

window.addToCart = function(game) {
    if (!currentUser) {
        showNotification('Inicia sesión para agregar al carrito', 'error');
        setTimeout(() => { window.location.href = 'login.html'; }, 1500);
        return false;
    }
    
    const existingItem = globalCart.find(item => item.id === game.id);
    if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 1) + 1;
    } else {
        globalCart.push({
            id: game.id,
            title: game.title || game.nombre,
            price: game.price,
            image: game.image || game.img,
            platforms: game.platforms || game.plataforma || ['pc'],
            quantity: 1
        });
    }
    saveCart();
    showNotification(`${game.title || game.nombre} agregado al carrito`, 'success');
    return true;
};

window.removeFromCart = function(index) {
    globalCart.splice(index, 1);
    saveCart();
    showNotification('Producto eliminado', 'info');
};

window.updateQuantity = function(index, change) {
    if (globalCart[index]) {
        const newQty = (globalCart[index].quantity || 1) + change;
        if (newQty <= 0) {
            removeFromCart(index);
        } else {
            globalCart[index].quantity = newQty;
            saveCart();
        }
    }
};

function getCartTotal() {
    return globalCart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
}

// ======================== FAVORITOS ========================
function loadFavorites() {
    const savedFavs = localStorage.getItem('favorites');
    globalFavorites = savedFavs ? JSON.parse(savedFavs) : [];
    return globalFavorites;
}

function saveFavorites() {
    localStorage.setItem('favorites', JSON.stringify(globalFavorites));
    window.dispatchEvent(new Event('favoritesUpdated'));
}

window.toggleFavorite = function(game) {
    if (!currentUser) {
        showNotification('Inicia sesión para guardar favoritos', 'error');
        setTimeout(() => { window.location.href = 'login.html'; }, 1500);
        return false;
    }
    
    const exists = globalFavorites.some(f => f.id === game.id);
    if (exists) {
        globalFavorites = globalFavorites.filter(f => f.id !== game.id);
        showNotification(`${game.title || game.nombre} eliminado de favoritos`, 'info');
    } else {
        globalFavorites.push({
            id: game.id,
            title: game.title || game.nombre,
            price: game.price,
            image: game.image || game.img,
            platforms: game.platforms || game.plataforma
        });
        showNotification(`${game.title || game.nombre} agregado a favoritos`, 'success');
    }
    saveFavorites();
    return true;
};

window.isFavorite = function(gameId) {
    return globalFavorites.some(f => f.id === gameId);
};

// ======================== USUARIO / AUTENTICACIÓN ========================
function loadCurrentUser() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
        } catch(e) {
            currentUser = null;
        }
    } else {
        currentUser = null;
    }
    updateUserUI();
    return currentUser;
}

function saveCurrentUser(user) {
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    updateUserUI();
}

function logoutUser() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUserUI();
    showNotification('Sesión cerrada correctamente', 'info');
    setTimeout(() => { window.location.href = 'index.html'; }, 1000);
}

function updateUserUI() {
    const userGreeting = document.getElementById('user-greeting');
    const loginBtn = document.getElementById('login-btn');
    const logoutBtnElem = document.getElementById('logout-btn');
    const userArea = document.getElementById('userArea');
    
    if (currentUser) {
        const displayName = currentUser.username || currentUser.email.split('@')[0];
        if (userGreeting) userGreeting.textContent = `👋 Hola, ${displayName}`;
        if (loginBtn) loginBtn.style.display = 'none';
        if (logoutBtnElem) logoutBtnElem.style.display = 'flex';
        if (userArea) {
            userArea.innerHTML = `<span>Hola, ${displayName}</span>
                                  <button id="logoutBtnHeader">Cerrar sesión</button>`;
            const logoutHeader = document.getElementById('logoutBtnHeader');
            if (logoutHeader) logoutHeader.addEventListener('click', logoutUser);
        }
    } else {
        if (userGreeting) userGreeting.textContent = '';
        if (loginBtn) loginBtn.style.display = 'flex';
        if (logoutBtnElem) logoutBtnElem.style.display = 'none';
        if (userArea) {
            userArea.innerHTML = `<a href="login.html" id="loginLinkHeader">Login</a>`;
        }
    }
}

// ======================== WALLET Y BIBLIOTECA ========================
function getUserWallet() {
    if (!currentUser) return 0;
    const wallets = JSON.parse(localStorage.getItem('userWallets') || '{}');
    return wallets[currentUser.email] || 100.00;
}

function saveUserWallet(amount) {
    if (!currentUser) return;
    const wallets = JSON.parse(localStorage.getItem('userWallets') || '{}');
    wallets[currentUser.email] = amount;
    localStorage.setItem('userWallets', JSON.stringify(wallets));
}

function addFunds(amount = 50) {
    if (!currentUser) {
        showNotification('Inicia sesión para recargar', 'error');
        return false;
    }
    const newWallet = getUserWallet() + amount;
    saveUserWallet(newWallet);
    showNotification(`💰 Se añadieron $${amount}. Nuevo saldo: $${newWallet}`, 'success');
    return true;
}

function getUserLibrary() {
    if (!currentUser) return [];
    const libraries = JSON.parse(localStorage.getItem('userLibraries') || '{}');
    return libraries[currentUser.email] || [];
}

function saveUserLibrary(library) {
    if (!currentUser) return;
    const libraries = JSON.parse(localStorage.getItem('userLibraries') || '{}');
    libraries[currentUser.email] = library;
    localStorage.setItem('userLibraries', JSON.stringify(libraries));
}

function addToLibrary(game) {
    if (!currentUser) return false;
    const library = getUserLibrary();
    const exists = library.some(g => g.id === game.id);
    if (!exists) {
        library.push({
            id: game.id,
            title: game.title,
            price: game.price,
            image: game.image,
            purchaseDate: new Date().toISOString()
        });
        saveUserLibrary(library);
        return true;
    }
    return false;
}

// ======================== CHECKOUT / COMPRA ========================
function processCheckout() {
    if (!currentUser) {
        showNotification('Inicia sesión para comprar', 'error');
        return false;
    }
    
    if (globalCart.length === 0) {
        showNotification('Tu carrito está vacío', 'error');
        return false;
    }
    
    const subtotal = getCartTotal();
    let wallet = getUserWallet();
    
    if (wallet >= subtotal) {
        // Restar dinero
        wallet -= subtotal;
        saveUserWallet(wallet);
        
        // Agregar juegos a biblioteca
        const library = getUserLibrary();
        globalCart.forEach(cartItem => {
            const exists = library.some(g => g.id === cartItem.id);
            if (!exists) {
                library.push({
                    id: cartItem.id,
                    title: cartItem.title,
                    price: cartItem.price,
                    image: cartItem.image,
                    purchaseDate: new Date().toISOString()
                });
            }
        });
        saveUserLibrary(library);
        
        // Vaciar carrito
        globalCart = [];
        saveCart();
        
        showNotification(`🎉 Compra exitosa! Total: $${subtotal.toFixed(2)}`, 'success');
        
        // Cerrar modales si están abiertos
        const checkoutModal = document.getElementById('checkout-modal');
        if (checkoutModal) checkoutModal.classList.remove('show');
        
        return true;
    } else {
        showNotification(`Saldo insuficiente. Necesitas $${subtotal.toFixed(2)}`, 'error');
        return false;
    }
}

// ======================== NOTIFICACIONES ========================
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i> ${message}`;
    notification.style.cssText = `
        position: fixed;
        top: 90px;
        right: 20px;
        background: ${type === 'success' ? '#00d68f' : type === 'error' ? '#ff4757' : '#ffa502'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-weight: 500;
        z-index: 1002;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2500);
}

// ======================== LOGIN / REGISTRO ========================
function handleLogin(email, password) {
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    
    if (users[email] && users[email].password === password) {
        currentUser = {
            email: email,
            username: users[email].username,
            isLogged: true
        };
        saveCurrentUser(currentUser);
        showNotification(`✅ Bienvenido, ${currentUser.username}!`, 'success');
        return true;
    } else if (!users[email]) {
        // Registrar nuevo usuario
        const username = email.split('@')[0];
        users[email] = {
            password: password,
            username: username
        };
        localStorage.setItem('users', JSON.stringify(users));
        
        // Inicializar wallet
        const wallets = JSON.parse(localStorage.getItem('userWallets') || '{}');
        wallets[email] = 100.00;
        localStorage.setItem('userWallets', JSON.stringify(wallets));
        
        currentUser = {
            email: email,
            username: username,
            isLogged: true
        };
        saveCurrentUser(currentUser);
        showNotification(`🎮 ¡Bienvenido ${username}! Se te han otorgado $100.00`, 'success');
        return true;
    } else {
        showNotification('Contraseña incorrecta', 'error');
        return false;
    }
}

// ======================== CARRITO MODAL ========================
function setupCartModal() {
    const cartToggle = document.getElementById('cart-toggle');
    const cartModal = document.getElementById('cart-modal');
    const closeCart = document.getElementById('close-cart');
    
    if (cartToggle && cartModal) {
        cartToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            cartModal.classList.toggle('show');
            renderCartModal();
        });
        
        if (closeCart) {
            closeCart.addEventListener('click', () => {
                cartModal.classList.remove('show');
            });
        }
        
        document.addEventListener('click', (e) => {
            if (cartModal.classList.contains('show') && 
                !cartModal.contains(e.target) && 
                !cartToggle.contains(e.target)) {
                cartModal.classList.remove('show');
            }
        });
    }
}

function renderCartModal() {
    const cartItemsModal = document.getElementById('cart-items');
    const cartTotalPriceModal = document.getElementById('cart-total-price');
    
    if (!cartItemsModal) return;
    
    cartItemsModal.innerHTML = '';
    
    if (globalCart.length === 0) {
        cartItemsModal.innerHTML = '<p style="text-align: center; padding: 20px;">Tu carrito está vacío</p>';
        if (cartTotalPriceModal) cartTotalPriceModal.textContent = '$0.00';
        return;
    }
    
    let total = 0;
    globalCart.forEach((item, index) => {
        const itemTotal = item.price * (item.quantity || 1);
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div>
                <strong>${item.title}</strong><br>
                $${item.price.toFixed(2)} x ${item.quantity || 1}
            </div>
            <div>
                <button class="remove-btn" onclick="removeFromCart(${index})" style="background: none; border: none; color: #ff4757; cursor: pointer;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        cartItemsModal.appendChild(cartItem);
    });
    
    if (cartTotalPriceModal) cartTotalPriceModal.textContent = `$${total.toFixed(2)}`;
}

// ======================== INICIALIZACIÓN ========================
document.addEventListener('DOMContentLoaded', () => {
    // Cargar datos
    loadCart();
    loadFavorites();
    loadCurrentUser();
    
    // Configurar modal del carrito
    setupCartModal();
    
    // Botón de logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logoutUser);
    }
    
    // Escuchar cambios en el carrito
    window.addEventListener('cartUpdated', () => {
        renderCartModal();
        updateCartCounters();
    });
    
    // Inicializar acordeones si existen
    const accordions = document.querySelectorAll('.accordion');
    accordions.forEach(accordion => {
        accordion.addEventListener('click', function() {
            this.classList.toggle('active');
            const panel = this.nextElementSibling;
            if (panel) {
                if (panel.style.maxHeight) {
                    panel.style.maxHeight = null;
                } else {
                    panel.style.maxHeight = panel.scrollHeight + "px";
                }
            }
        });
    });
});

// Exponer funciones globales
window.globalCart = globalCart;
window.addFunds = addFunds;
window.processCheckout = processCheckout;
window.getUserWallet = getUserWallet;
window.getUserLibrary = getUserLibrary;
window.showNotification = showNotification;
window.handleLogin = handleLogin;
window.logoutUser = logoutUser;