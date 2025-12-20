/**
 * Professional Wishlist Functionality for SNOZ Art Shop
 * Allows users to save and manage favorite artworks
 */

class ArtworkWishlist {
    constructor() {
        this.wishlistKey = 'snoz_artwork_wishlist';
        this.wishlist = this.loadWishlist();
        this.initializeWishlist();
    }

    initializeWishlist() {
        this.createWishlistInterface();
        this.addWishlistButtons();
        this.updateWishlistCount();
        this.bindEvents();
    }

    loadWishlist() {
        try {
            const saved = localStorage.getItem(this.wishlistKey);
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error loading wishlist:', error);
            return [];
        }
    }

    saveWishlist() {
        try {
            localStorage.setItem(this.wishlistKey, JSON.stringify(this.wishlist));
            this.updateWishlistCount();
        } catch (error) {
            console.error('Error saving wishlist:', error);
        }
    }

    addToWishlist(artworkId, title, price, image, description = '') {
        // Check if already in wishlist
        if (this.isInWishlist(artworkId)) {
            this.showNotification('Already in your wishlist!', 'info');
            return;
        }

        const artwork = {
            id: artworkId,
            title,
            price,
            image,
            description,
            dateAdded: new Date().toISOString()
        };

        this.wishlist.unshift(artwork); // Add to beginning
        this.saveWishlist();
        this.updateWishlistButtons();
        this.showNotification(`"${title}" added to wishlist!`, 'success');
        
        // Update wishlist view if it's open
        if (document.getElementById('wishlist-interface').style.display === 'block') {
            this.renderWishlist();
        }
    }

    removeFromWishlist(artworkId) {
        const artwork = this.wishlist.find(item => item.id === artworkId);
        this.wishlist = this.wishlist.filter(item => item.id !== artworkId);
        this.saveWishlist();
        this.updateWishlistButtons();
        
        if (artwork) {
            this.showNotification(`"${artwork.title}" removed from wishlist`, 'info');
        }
        
        // Update wishlist view if it's open
        if (document.getElementById('wishlist-interface').style.display === 'block') {
            this.renderWishlist();
        }
    }

    isInWishlist(artworkId) {
        return this.wishlist.some(item => item.id === artworkId);
    }

    createWishlistInterface() {
        // Check if interface already exists
        if (document.getElementById('wishlist-interface')) {
            return;
        }

        const wishlistInterface = document.createElement('div');
        wishlistInterface.id = 'wishlist-interface';
        wishlistInterface.className = 'wishlist-interface';
        wishlistInterface.innerHTML = `
            <div class="wishlist-container">
                <div class="wishlist-header">
                    <h3>💖 My Wishlist</h3>
                    <button class="wishlist-toggle" onclick="artworkWishlist.toggleWishlist()">×</button>
                </div>
                
                <div class="wishlist-content">
                    <div id="wishlist-items" class="wishlist-items"></div>
                    <div id="wishlist-empty" class="wishlist-empty" style="display: none;">
                        <h4>Your wishlist is empty</h4>
                        <p>Browse our collection and add artworks you love!</p>
                        <button class="btn btn-primary" onclick="artworkWishlist.toggleWishlist()">
                            Continue Shopping
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Add CSS for wishlist interface
        this.addWishlistStyles();
        
        // Insert into page
        document.body.appendChild(wishlistInterface);
    }

    addWishlistStyles() {
        if (document.getElementById('wishlist-styles')) {
            return;
        }

        const style = document.createElement('style');
        style.id = 'wishlist-styles';
        style.textContent = `
            .wishlist-interface {
                display: none;
                position: fixed;
                top: 0;
                right: 0;
                width: 400px;
                height: 100%;
                background: white;
                box-shadow: -5px 0 20px rgba(0,0,0,0.1);
                z-index: 10000;
                overflow-y: auto;
            }

            .wishlist-container {
                padding: 2rem;
                height: 100%;
                display: flex;
                flex-direction: column;
            }

            .wishlist-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 2rem;
                padding-bottom: 1rem;
                border-bottom: 2px solid #eee;
            }

            .wishlist-header h3 {
                margin: 0;
                color: #333;
                font-size: 1.5rem;
            }

            .wishlist-toggle {
                background: none;
                border: none;
                font-size: 2rem;
                cursor: pointer;
                color: #666;
                padding: 0;
                width: 40px;
                height: 40px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                transition: background-color 0.3s ease;
            }

            .wishlist-toggle:hover {
                background: #f5f5f5;
            }

            .wishlist-content {
                flex: 1;
            }

            .wishlist-items {
                display: flex;
                flex-direction: column;
                gap: 1rem;
            }

            .wishlist-item {
                display: flex;
                gap: 1rem;
                padding: 1rem;
                border: 1px solid #eee;
                border-radius: 8px;
                transition: box-shadow 0.3s ease;
            }

            .wishlist-item:hover {
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }

            .wishlist-item-image {
                width: 80px;
                height: 80px;
                object-fit: cover;
                border-radius: 4px;
            }

            .wishlist-item-details {
                flex: 1;
                display: flex;
                flex-direction: column;
                gap: 0.5rem;
            }

            .wishlist-item-title {
                font-weight: 600;
                margin: 0;
                color: #333;
                font-size: 0.9rem;
                line-height: 1.3;
            }

            .wishlist-item-price {
                font-weight: 600;
                color: #007bff;
                font-size: 1rem;
            }

            .wishlist-item-actions {
                display: flex;
                gap: 0.5rem;
                margin-top: auto;
            }

            .wishlist-item-btn {
                padding: 0.4rem 0.8rem;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                font-size: 0.8rem;
                transition: background-color 0.3s ease;
            }

            .btn-cart {
                background: #28a745;
                color: white;
            }

            .btn-cart:hover {
                background: #1e7e34;
            }

            .btn-remove {
                background: #dc3545;
                color: white;
            }

            .btn-remove:hover {
                background: #c82333;
            }

            .wishlist-empty {
                text-align: center;
                padding: 3rem 1rem;
                color: #666;
            }

            .wishlist-empty h4 {
                margin: 0 0 1rem;
                color: #333;
            }

            .wishlist-button {
                background: none !important;
                border: none !important;
                cursor: pointer;
                padding: 0.5rem !important;
                font-size: 1.2rem;
                transition: transform 0.2s ease;
                color: #666;
            }

            .wishlist-button:hover {
                transform: scale(1.1);
            }

            .wishlist-button.in-wishlist {
                color: #e74c3c;
            }

            .wishlist-count {
                background: #e74c3c;
                color: white;
                border-radius: 50%;
                padding: 0.2rem 0.5rem;
                font-size: 0.8rem;
                margin-left: 0.5rem;
            }

            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 1rem 1.5rem;
                background: white;
                border-radius: 6px;
                box-shadow: 0 5px 20px rgba(0,0,0,0.1);
                z-index: 10001;
                transform: translateX(400px);
                transition: transform 0.3s ease;
            }

            .notification.show {
                transform: translateX(0);
            }

            .notification.success {
                border-left: 4px solid #28a745;
            }

            .notification.info {
                border-left: 4px solid #17a2b8;
            }

            @media (max-width: 768px) {
                .wishlist-interface {
                    width: 100%;
                    right: 0;
                }
                
                .wishlist-container {
                    padding: 1rem;
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    addWishlistButtons() {
        // Add to product cards
        const productCards = document.querySelectorAll('.product-card');
        productCards.forEach(card => {
            if (card.querySelector('.wishlist-button')) return; // Already added
            
            const cardContent = card.querySelector('.card-content');
            if (!cardContent) return;
            
            const dataId = card.getAttribute('data-id');
            const title = card.querySelector('h3')?.textContent || 'Unknown';
            const priceElement = card.querySelector('.price[data-price]');
            const price = priceElement?.getAttribute('data-price') || '0';
            const image = card.querySelector('img')?.src || '';
            const description = card.querySelector('p')?.textContent || '';
            
            if (dataId) {
                const wishlistBtn = document.createElement('button');
                wishlistBtn.className = 'wishlist-button';
                wishlistBtn.innerHTML = this.isInWishlist(parseInt(dataId)) ? '💖' : '🤍';
                wishlistBtn.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.toggleWishlistItem(parseInt(dataId), title, parseFloat(price), image, description);
                };
                
                // Insert before the main CTA button
                const ctaButton = cardContent.querySelector('.cta-button');
                if (ctaButton) {
                    ctaButton.parentNode.insertBefore(wishlistBtn, ctaButton);
                }
            }
        });

        // Add wishlist link to navigation
        this.addWishlistNavLink();
    }

    addWishlistNavLink() {
        const navMenus = document.querySelectorAll('.nav-menu');
        navMenus.forEach(navMenu => {
            if (!navMenu.querySelector('.wishlist-nav')) {
                const wishlistLi = document.createElement('li');
                wishlistLi.innerHTML = `
                    <a href="#" class="wishlist-nav" onclick="artworkWishlist.toggleWishlist(); return false;">
                        💖 Wishlist<span class="wishlist-count" id="wishlistCount">0</span>
                    </a>
                `;
                
                // Insert before currency selector or cart
                const currencyContainer = navMenu.querySelector('#currency-selector-container');
                const cartLink = navMenu.querySelector('.cart-icon').parentElement;
                const insertBefore = currencyContainer || cartLink;
                
                if (insertBefore) {
                    navMenu.insertBefore(wishlistLi, insertBefore);
                }
            }
        });
    }

    updateWishlistButtons() {
        const wishlistButtons = document.querySelectorAll('.wishlist-button');
        wishlistButtons.forEach(button => {
            const card = button.closest('.product-card');
            if (card) {
                const dataId = parseInt(card.getAttribute('data-id'));
                button.innerHTML = this.isInWishlist(dataId) ? '💖' : '🤍';
                button.classList.toggle('in-wishlist', this.isInWishlist(dataId));
            }
        });
    }

    updateWishlistCount() {
        const countElements = document.querySelectorAll('#wishlistCount');
        countElements.forEach(element => {
            element.textContent = this.wishlist.length;
            element.style.display = this.wishlist.length > 0 ? 'inline' : 'none';
        });
    }

    toggleWishlistItem(artworkId, title, price, image, description) {
        if (this.isInWishlist(artworkId)) {
            this.removeFromWishlist(artworkId);
        } else {
            this.addToWishlist(artworkId, title, price, image, description);
        }
    }

    renderWishlist() {
        const wishlistItems = document.getElementById('wishlist-items');
        const wishlistEmpty = document.getElementById('wishlist-empty');
        
        if (!wishlistItems || !wishlistEmpty) return;
        
        if (this.wishlist.length === 0) {
            wishlistItems.style.display = 'none';
            wishlistEmpty.style.display = 'block';
            return;
        }
        
        wishlistItems.style.display = 'flex';
        wishlistEmpty.style.display = 'none';
        
        wishlistItems.innerHTML = this.wishlist.map(item => `
            <div class="wishlist-item">
                <img src="${item.image}" alt="${item.title}" class="wishlist-item-image">
                <div class="wishlist-item-details">
                    <h4 class="wishlist-item-title">${item.title}</h4>
                    <div class="wishlist-item-price" data-price="${item.price}">$${item.price.toLocaleString()}</div>
                    <div class="wishlist-item-actions">
                        <button class="wishlist-item-btn btn-cart" onclick="artworkWishlist.addToCartFromWishlist(${item.id}, '${item.title}', ${item.price}, '${item.image}')">
                            Add to Cart
                        </button>
                        <button class="wishlist-item-btn btn-remove" onclick="artworkWishlist.removeFromWishlist(${item.id})">
                            Remove
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
        
        // Update prices with current currency if converter is available
        if (window.currencyConverter) {
            window.currencyConverter.updatePrices();
        }
    }

    addToCartFromWishlist(artworkId, title, price, image) {
        // Use existing addToCart function if available
        if (typeof addToCart === 'function') {
            addToCart(artworkId, title, price, image);
            this.showNotification(`"${title}" added to cart!`, 'success');
        } else {
            this.showNotification('Cart functionality not available', 'info');
        }
    }

    toggleWishlist() {
        const wishlistInterface = document.getElementById('wishlist-interface');
        if (wishlistInterface) {
            const isVisible = wishlistInterface.style.display === 'block';
            wishlistInterface.style.display = isVisible ? 'none' : 'block';
            
            if (!isVisible) {
                this.renderWishlist();
            }
        }
    }

    showWishlist() {
        const wishlistInterface = document.getElementById('wishlist-interface');
        if (wishlistInterface) {
            wishlistInterface.style.display = 'block';
            this.renderWishlist();
        }
    }

    hideWishlist() {
        const wishlistInterface = document.getElementById('wishlist-interface');
        if (wishlistInterface) {
            wishlistInterface.style.display = 'none';
        }
    }

    bindEvents() {
        // Close wishlist when clicking outside
        document.addEventListener('click', (e) => {
            const wishlistInterface = document.getElementById('wishlist-interface');
            const wishlistNav = document.querySelector('.wishlist-nav');
            
            if (wishlistInterface && wishlistInterface.style.display === 'block') {
                if (!wishlistInterface.contains(e.target) && !wishlistNav?.contains(e.target)) {
                    this.hideWishlist();
                }
            }
        });
    }

    showNotification(message, type = 'info') {
        // Remove existing notification
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }
        
        // Create new notification
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Show notification
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Hide and remove notification
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Export wishlist data
    exportWishlist() {
        const data = {
            wishlist: this.wishlist,
            exportDate: new Date().toISOString(),
            totalItems: this.wishlist.length
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'snoz-artwork-wishlist.json';
        a.click();
        URL.revokeObjectURL(url);
    }

    // Clear entire wishlist
    clearWishlist() {
        if (confirm('Are you sure you want to clear your entire wishlist?')) {
            this.wishlist = [];
            this.saveWishlist();
            this.updateWishlistButtons();
            this.renderWishlist();
            this.showNotification('Wishlist cleared', 'info');
        }
    }
}

// Initialize wishlist when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.artworkWishlist = new ArtworkWishlist();
    
    // Re-add wishlist buttons after a short delay to ensure all content is loaded
    setTimeout(() => {
        if (window.artworkWishlist) {
            window.artworkWishlist.addWishlistButtons();
        }
    }, 500);
});