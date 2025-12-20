// New Arrivals Page JavaScript - Professional Features

document.addEventListener('DOMContentLoaded', function() {
    initializeTimer();
    initializeCart();
    initializeWaitlist();
    addViewTracking();
});

// Early Bird Timer
function initializeTimer() {
    const timerElement = document.getElementById('earlyBirdTimer');
    if (!timerElement) return;
    
    // Set timer for 24 hours from now
    const endTime = new Date().getTime() + (24 * 60 * 60 * 1000);
    
    const timer = setInterval(function() {
        const now = new Date().getTime();
        const timeLeft = endTime - now;
        
        if (timeLeft > 0) {
            const hours = Math.floor(timeLeft / (1000 * 60 * 60));
            const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
            
            document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
            document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
            document.getElementById('seconds').textContent = seconds.toString().padStart(2, '0');
        } else {
            clearInterval(timer);
            timerElement.innerHTML = '<span style="color: #ff4444;">⏰ Early Bird Pricing Expired</span>';
        }
    }, 1000);
}

// Enhanced Cart Functionality
let cart = JSON.parse(localStorage.getItem('snoz-cart')) || [];

function initializeCart() {
    updateCartDisplay();
}

function addToCart(id, name, price, image) {
    // Check if item already exists
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        showNotification('Item already in cart!', 'warning');
        return;
    }
    
    const item = {
        id: id,
        name: name,
        price: price,
        image: image,
        addedAt: new Date().toISOString()
    };
    
    cart.push(item);
    localStorage.setItem('snoz-cart', JSON.stringify(cart));
    updateCartDisplay();
    showNotification(`"${name}" added to your collection!`, 'success');
    
    // Add some urgency
    if (cart.length === 1) {
        setTimeout(() => {
            showNotification('🔥 Complete your purchase within 20 minutes to secure these pieces!', 'urgency');
        }, 3000);
    }
}

function updateCartDisplay() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (cartCount) {
        cartCount.textContent = cart.length;
    }
    
    if (cartItems) {
        cartItems.innerHTML = cart.length === 0 
            ? '<p>Your collection is empty</p>'
            : cart.map(item => `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 5px;">
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <div class="cart-item-price">$${item.price}</div>
                    </div>
                    <button onclick="removeFromCart(${item.id})" style="background: #ff4444; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer;">Remove</button>
                </div>
            `).join('');
    }
    
    if (cartTotal) {
        const total = cart.reduce((sum, item) => sum + item.price, 0);
        cartTotal.innerHTML = `
            <div style="font-size: 1.2rem; font-weight: bold;">Total: $${total}</div>
            ${cart.length > 1 ? '<div style="color: #00c851; font-size: 0.9rem;">✨ Multi-piece collector discount applied!</div>' : ''}
        `;
    }
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem('snoz-cart', JSON.stringify(cart));
    updateCartDisplay();
    showNotification('Item removed from cart', 'info');
}

function toggleCart() {
    // Redirect to cart page instead of modal
    window.location.href = 'cart.html';
}

function proceedToCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'warning');
        return;
    }
    
    // Redirect to dedicated cart page
    showNotification('Taking you to secure checkout...', 'success');
    setTimeout(() => {
        window.location.href = 'cart.html';
    }, 1000);
}

// Waitlist Functionality
function initializeWaitlist() {
    const waitlistForm = document.querySelector('.waitlist-form');
    if (waitlistForm) {
        waitlistForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            
            // Simulate API call
            showNotification('Adding you to the waitlist...', 'info');
            
            setTimeout(() => {
                showNotification(`✅ ${email} added to waitlist! You'll be notified of new releases.`, 'success');
                this.reset();
            }, 1500);
        });
    }
}

// View Tracking (Social Proof)
function addViewTracking() {
    // Simulate view tracking for social proof
    const socialProofElements = document.querySelectorAll('.social-proof');
    socialProofElements.forEach(element => {
        const currentViews = parseInt(element.textContent.match(/\d+/)[0]);
        
        // Randomly increase views every few seconds for demonstration
        setInterval(() => {
            if (Math.random() > 0.7) { // 30% chance every interval
                const newViews = currentViews + Math.floor(Math.random() * 3) + 1;
                element.textContent = `✨ ${newViews} people viewed this today`;
            }
        }, 30000); // Every 30 seconds
    });
}

// Notification System
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existing = document.querySelector('.notification');
    if (existing) {
        existing.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 5px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        max-width: 300px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    // Set background based on type
    const colors = {
        success: '#00c851',
        warning: '#ff9800',
        error: '#ff4444',
        info: '#2196F3',
        urgency: '#ff6b35'
    };
    
    notification.style.background = colors[type] || colors.info;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto remove
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

// Enhanced Product Interactions
document.addEventListener('click', function(e) {
    // Add hover effects and interactions
    if (e.target.classList.contains('product-card')) {
        // Track product views
        console.log('Product viewed:', e.target.dataset.id);
    }
});

// Initialize cart modal styles
const style = document.createElement('style');
style.textContent = `
    .cart-modal {
        display: none;
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        z-index: 1000;
        align-items: center;
        justify-content: center;
    }
    
    .cart-content {
        background: white;
        padding: 2rem;
        border-radius: 10px;
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
    }
    
    .cart-item {
        display: flex;
        gap: 1rem;
        align-items: center;
        padding: 1rem 0;
        border-bottom: 1px solid #eee;
    }
    
    .cart-item-details {
        flex: 1;
    }
    
    .cart-item-details h4 {
        margin: 0;
        color: #333;
    }
    
    .cart-item-price {
        color: #00c851;
        font-weight: bold;
    }
    
    .cart-actions {
        display: flex;
        gap: 1rem;
        margin-top: 1.5rem;
    }
    
    .notification {
        animation: slideIn 0.3s ease;
    }
    
    @keyframes slideIn {
        from { transform: translateX(100%); }
        to { transform: translateX(0); }
    }
`;
document.head.appendChild(style);