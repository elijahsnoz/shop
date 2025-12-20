// Cart Simple - JavaScript for simple cart functionality

// Load cart data from localStorage
let cart = JSON.parse(localStorage.getItem('snozCart')) || [];

// Initialize cart page
document.addEventListener('DOMContentLoaded', function() {
    updateCartDisplay();
    updateCartCount();
    initializeCart();
});

// Initialize cart functionality
function initializeCart() {
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }
}

// Update cart display
function updateCartDisplay() {
    const cartItemsList = document.getElementById('cartItemsList');
    const emptyCart = document.getElementById('emptyCart');
    
    if (cart.length === 0) {
        cartItemsList.style.display = 'none';
        emptyCart.style.display = 'block';
        updateCartSummary();
        return;
    }
    
    cartItemsList.style.display = 'flex';
    emptyCart.style.display = 'none';
    
    cartItemsList.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.title}">
            </div>
            
            <div class="cart-item-details">
                <h4>${item.title}</h4>
                <p class="cart-item-medium">${item.medium || 'Acrylic on Canvas'}</p>
                <p class="cart-item-size">${item.size || '24" x 36"'}</p>
                
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <input type="number" class="quantity-input" value="${item.quantity}" min="1" onchange="updateQuantity(${item.id}, this.value)">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
                
                <div class="cart-item-actions">
                    <button class="remove-item" onclick="removeFromCart(${item.id})">Remove</button>
                    <button class="wishlist-item" onclick="moveToWishlist(${item.id})">Move to Wishlist</button>
                </div>
            </div>
            
            <div class="cart-item-price">
                <div class="item-price">$${(item.price * item.quantity).toLocaleString()}</div>
            </div>
        </div>
    `).join('');
    
    updateCartSummary();
}

// Update cart summary
function updateCartSummary() {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shipping = 0; // Free shipping
    const total = subtotal + shipping;
    
    const subtotalElement = document.getElementById('subtotalAmount');
    const totalElement = document.getElementById('totalAmount');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (subtotalElement) {
        subtotalElement.textContent = `$${subtotal.toLocaleString()}`;
    }
    
    if (totalElement) {
        totalElement.textContent = `$${total.toLocaleString()}`;
    }
    
    if (checkoutBtn) {
        checkoutBtn.disabled = cart.length === 0;
        checkoutBtn.textContent = cart.length === 0 ? 'Cart Empty' : 'Secure Checkout';
    }
}

// Update cart count in header
function updateCartCount() {
    const cartCountElement = document.getElementById('cartCount');
    if (cartCountElement) {
        cartCountElement.textContent = cart.length;
    }
}

// Update item quantity
function updateQuantity(itemId, newQuantity) {
    const quantity = parseInt(newQuantity);
    
    if (quantity < 1) {
        removeFromCart(itemId);
        return;
    }
    
    const itemIndex = cart.findIndex(item => item.id === itemId);
    if (itemIndex !== -1) {
        cart[itemIndex].quantity = quantity;
        localStorage.setItem('snozCart', JSON.stringify(cart));
        updateCartDisplay();
        updateCartCount();
        
        showNotification('Quantity updated', 'info');
    }
}

// Remove item from cart
function removeFromCart(itemId) {
    const itemIndex = cart.findIndex(item => item.id === itemId);
    
    if (itemIndex !== -1) {
        const item = cart[itemIndex];
        cart.splice(itemIndex, 1);
        localStorage.setItem('snozCart', JSON.stringify(cart));
        updateCartDisplay();
        updateCartCount();
        
        showNotification(`${item.title} removed from cart`, 'info');
    }
}

// Move item to wishlist
function moveToWishlist(itemId) {
    const itemIndex = cart.findIndex(item => item.id === itemId);
    
    if (itemIndex !== -1) {
        const item = cart[itemIndex];
        
        // Add to wishlist
        let wishlist = JSON.parse(localStorage.getItem('snozWishlist')) || [];
        const existingWishlistItem = wishlist.find(w => w.id === itemId);
        
        if (!existingWishlistItem) {
            wishlist.push({
                id: item.id,
                title: item.title,
                price: item.price,
                image: item.image,
                medium: item.medium,
                size: item.size
            });
            localStorage.setItem('snozWishlist', JSON.stringify(wishlist));
        }
        
        // Remove from cart
        cart.splice(itemIndex, 1);
        localStorage.setItem('snozCart', JSON.stringify(cart));
        updateCartDisplay();
        updateCartCount();
        
        showNotification(`${item.title} moved to wishlist`, 'success');
    }
}

// Add recommended item to cart
function addRecommendedToCart(id, title, price) {
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        showNotification('This artwork is already in your cart', 'info');
        return;
    }
    
    const newItem = {
        id: id,
        title: title,
        price: price,
        image: `assets/images/studio & blogs/Art${id}.jpg`,
        medium: 'Acrylic on Canvas',
        size: '24" x 36"',
        quantity: 1
    };
    
    cart.push(newItem);
    localStorage.setItem('snozCart', JSON.stringify(cart));
    updateCartDisplay();
    updateCartCount();
    
    showNotification(`${title} added to cart!`, 'success');
}

// Handle checkout
function handleCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty', 'error');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // For now, show checkout summary
    const checkoutSummary = cart.map(item => 
        `${item.title} (${item.quantity}x) - $${(item.price * item.quantity).toLocaleString()}`
    ).join('\n');
    
    const confirmation = confirm(
        `Checkout Summary:\n\n${checkoutSummary}\n\nTotal: $${total.toLocaleString()}\n\nProceed to payment?`
    );
    
    if (confirmation) {
        showNotification('Redirecting to secure payment...', 'info');
        // Here you would typically redirect to a payment processor
        setTimeout(() => {
            showNotification('Payment system integration needed', 'info');
        }, 1500);
    }
}

// Show notification function (reused from main simple-shop.js)
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#00c851' : type === 'error' ? '#ff3547' : '#333'};
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        font-size: 14px;
        font-weight: 600;
        z-index: 10000;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Remove after delay
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Search and mobile menu functions (imported from main simple-shop.js)
function toggleSearch() {
    const searchContainer = document.getElementById('searchContainer');
    const searchInput = document.getElementById('searchInput');
    
    if (searchContainer.classList.contains('active')) {
        searchContainer.classList.remove('active');
    } else {
        searchContainer.classList.add('active');
        searchInput.focus();
    }
}

function toggleMobileMenu() {
    const nav = document.querySelector('.main-nav');
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    
    nav.classList.toggle('mobile-active');
    mobileBtn.classList.toggle('active');
}

// Export for global access
window.cartSimple = {
    updateQuantity,
    removeFromCart,
    moveToWishlist,
    addRecommendedToCart,
    cart
};