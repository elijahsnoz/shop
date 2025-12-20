// New Arrivals Simple - JavaScript for new arrivals functionality

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    initializeNotifications();
});

// Update cart count
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('snozCart')) || [];
    const cartCountElement = document.getElementById('cartCount');
    if (cartCountElement) {
        cartCountElement.textContent = cart.length;
    }
}

// Add to cart functionality
function addToCart(productId, title, price) {
    let cart = JSON.parse(localStorage.getItem('snozCart')) || [];
    
    // Check if item already in cart
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        showNotification('This artwork is already in your cart', 'info');
        return;
    }
    
    // Create product object
    const product = {
        id: productId,
        title: title,
        price: price,
        image: getProductImage(productId),
        medium: getProductMedium(productId),
        size: getProductSize(productId),
        quantity: 1
    };
    
    cart.push(product);
    localStorage.setItem('snozCart', JSON.stringify(cart));
    updateCartCount();
    showNotification(`${title} added to cart successfully!`, 'success');
    
    // Update button temporarily
    const button = event.target;
    const originalText = button.textContent;
    button.textContent = 'Added to Cart';
    button.style.background = '#00c851';
    button.style.borderColor = '#00c851';
    
    setTimeout(() => {
        button.textContent = originalText;
        button.style.background = '#000';
        button.style.borderColor = '#000';
    }, 2000);
}

// Get product image based on ID
function getProductImage(productId) {
    const imageMap = {
        100: 'assets/images/studio & blogs/Art1.jpg',
        101: 'assets/images/studio & blogs/Art2.JPG',
        102: 'assets/images/studio & blogs/Art3.JPG',
        103: 'assets/images/studio & blogs/Art4.JPG',
        104: 'assets/images/studio & blogs/IMG_0480.jpg',
        105: 'assets/images/studio & blogs/IMG_0485.jpg'
    };
    return imageMap[productId] || 'assets/images/studio & blogs/Art1.jpg';
}

// Get product medium based on ID
function getProductMedium(productId) {
    const mediumMap = {
        100: 'Digital Art Print',
        101: 'Acrylic on Canvas',
        102: 'Acrylic on Canvas',
        103: 'Mixed Media on Canvas',
        104: 'Acrylic on Canvas',
        105: 'Mixed Media on Canvas'
    };
    return mediumMap[productId] || 'Acrylic on Canvas';
}

// Get product size based on ID
function getProductSize(productId) {
    const sizeMap = {
        100: '12" x 16"',
        101: '24" x 30"',
        102: '28" x 36"',
        103: '24" x 32"',
        104: '30" x 40"',
        105: '24" x 36"'
    };
    return sizeMap[productId] || '24" x 36"';
}

// Notify when available functionality
function notifyWhenAvailable(productId) {
    const email = prompt('Enter your email to be notified when this artwork becomes available:');
    
    if (email && validateEmail(email)) {
        // Store notification request (in real app, this would go to a backend)
        let notifications = JSON.parse(localStorage.getItem('artworkNotifications')) || [];
        
        const existingNotification = notifications.find(n => n.productId === productId && n.email === email);
        
        if (existingNotification) {
            showNotification('You are already subscribed for notifications on this artwork', 'info');
            return;
        }
        
        notifications.push({
            productId: productId,
            email: email,
            timestamp: new Date().toISOString()
        });
        
        localStorage.setItem('artworkNotifications', JSON.stringify(notifications));
        showNotification('You will be notified when this artwork becomes available!', 'success');
        
        // Update button
        const button = event.target;
        const originalText = button.textContent;
        button.textContent = 'Notification Set';
        button.style.background = '#00c851';
        button.style.borderColor = '#00c851';
        
        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = '#fff';
            button.style.borderColor = '#666';
        }, 3000);
        
    } else if (email) {
        showNotification('Please enter a valid email address', 'error');
    }
}

// Validate email
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Handle newsletter subscription
function handleNewsletter(event) {
    event.preventDefault();
    
    const emailInput = event.target.querySelector('input[type="email"]');
    const email = emailInput.value.trim();
    
    if (!email) {
        showNotification('Please enter your email address', 'error');
        return;
    }
    
    if (!validateEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    // Store newsletter subscription (in real app, this would go to a backend)
    let newsletters = JSON.parse(localStorage.getItem('newsletterSubscriptions')) || [];
    
    if (newsletters.includes(email)) {
        showNotification('You are already subscribed to our newsletter', 'info');
        return;
    }
    
    newsletters.push(email);
    localStorage.setItem('newsletterSubscriptions', JSON.stringify(newsletters));
    
    showNotification('Thank you for subscribing to our newsletter!', 'success');
    emailInput.value = '';
}

// Initialize notifications on page load
function initializeNotifications() {
    // Check if user has pending notifications for now available items
    const notifications = JSON.parse(localStorage.getItem('artworkNotifications')) || [];
    
    // This would typically check against a backend API
    // For demo purposes, we'll show a random notification sometimes
    if (Math.random() < 0.1 && notifications.length > 0) {
        setTimeout(() => {
            showNotification('New artwork available! Check your email for details.', 'info');
        }, 2000);
    }
}

// Show notification function (reused from simple-shop.js)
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
    }, 4000);
}

// Search and mobile menu functions (imported from main simple-shop.js)
function toggleSearch() {
    const searchContainer = document.getElementById('searchContainer');
    const searchInput = document.getElementById('searchInput');
    
    if (searchContainer && searchContainer.classList.contains('active')) {
        searchContainer.classList.remove('active');
    } else if (searchContainer) {
        searchContainer.classList.add('active');
        if (searchInput) searchInput.focus();
    }
}

function toggleMobileMenu() {
    const nav = document.querySelector('.main-nav');
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    
    if (nav) nav.classList.toggle('mobile-active');
    if (mobileBtn) mobileBtn.classList.toggle('active');
}

// Export for global access
window.newArrivalsSimple = {
    addToCart,
    notifyWhenAvailable,
    handleNewsletter
};