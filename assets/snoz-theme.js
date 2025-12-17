// Shopify Cart functionality for SNOZ theme
class CartManager {
  constructor() {
    this.cart = {};
    this.bindEvents();
    this.updateCartCount();
  }

  bindEvents() {
    // Quick add to cart buttons
    document.addEventListener('click', (e) => {
      if (e.target.closest('.quick-add-btn')) {
        e.preventDefault();
        this.handleQuickAdd(e.target.closest('.quick-add-btn'));
      }
    });

    // Cart icon click
    const cartIcon = document.getElementById('cart-icon-bubble');
    if (cartIcon) {
      cartIcon.addEventListener('click', (e) => {
        if (document.body.classList.contains('drawer-cart')) {
          e.preventDefault();
          this.openCartDrawer();
        }
      });
    }
  }

  async handleQuickAdd(button) {
    const form = button.closest('form');
    if (!form) return;

    const formData = new FormData(form);
    
    // Show loading state
    button.classList.add('loading');
    button.disabled = true;

    try {
      const response = await fetch('/cart/add.js', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        const item = await response.json();
        this.showCartNotification(item);
        this.updateCartCount();
      } else {
        const error = await response.json();
        this.showError(error.message || 'Failed to add item to cart');
      }
    } catch (error) {
      this.showError('Network error occurred');
    } finally {
      // Remove loading state
      button.classList.remove('loading');
      button.disabled = false;
    }
  }

  async updateCartCount() {
    try {
      const response = await fetch('/cart.js');
      const cart = await response.json();
      this.cart = cart;
      
      const cartCountBubble = document.querySelector('.cart-count-bubble');
      const cartIcon = document.getElementById('cart-icon-bubble');
      
      if (cart.item_count > 0) {
        if (cartCountBubble) {
          cartCountBubble.textContent = cart.item_count < 100 ? cart.item_count : '99+';
        } else if (cartIcon) {
          // Create cart count bubble if it doesn't exist
          const bubble = document.createElement('div');
          bubble.className = 'cart-count-bubble';
          bubble.innerHTML = `
            <span aria-hidden="true">${cart.item_count < 100 ? cart.item_count : '99+'}</span>
            <span class="visually-hidden">${cart.item_count} items in cart</span>
          `;
          cartIcon.appendChild(bubble);
        }
      } else if (cartCountBubble) {
        cartCountBubble.remove();
      }
    } catch (error) {
      console.error('Failed to update cart count:', error);
    }
  }

  showCartNotification(item) {
    // Create or update cart notification
    let notification = document.getElementById('cart-notification');
    
    if (!notification) {
      notification = document.createElement('div');
      notification.id = 'cart-notification';
      notification.className = 'cart-notification';
      document.body.appendChild(notification);
    }

    notification.innerHTML = `
      <div class="cart-notification-content">
        <div class="cart-notification-icon">✓</div>
        <div class="cart-notification-text">
          <strong>${item.product_title}</strong> added to cart
        </div>
      </div>
    `;

    notification.classList.add('show');
    
    // Hide notification after 3 seconds
    setTimeout(() => {
      notification.classList.remove('show');
    }, 3000);
  }

  showError(message) {
    // Simple error notification
    let errorNotification = document.getElementById('error-notification');
    
    if (!errorNotification) {
      errorNotification = document.createElement('div');
      errorNotification.id = 'error-notification';
      errorNotification.className = 'error-notification';
      document.body.appendChild(errorNotification);
    }

    errorNotification.innerHTML = `
      <div class="error-notification-content">
        <div class="error-notification-icon">⚠</div>
        <div class="error-notification-text">${message}</div>
      </div>
    `;

    errorNotification.classList.add('show');
    
    // Hide notification after 4 seconds
    setTimeout(() => {
      errorNotification.classList.remove('show');
    }, 4000);
  }

  openCartDrawer() {
    // Implementation for cart drawer if needed
    const drawer = document.getElementById('cart-drawer');
    if (drawer) {
      drawer.classList.add('open');
    }
  }
}

// Gallery functionality
class SNOZGallery {
  constructor() {
    this.bindEvents();
  }

  bindEvents() {
    // Gallery item clicks
    document.addEventListener('click', (e) => {
      if (e.target.closest('.gallery-image')) {
        const image = e.target.closest('.gallery-image');
        this.openLightbox(image);
      }
    });

    // Like button functionality
    document.addEventListener('click', (e) => {
      if (e.target.closest('.likes')) {
        e.preventDefault();
        this.toggleLike(e.target.closest('.likes'));
      }
    });
  }

  openLightbox(image) {
    const modal = document.createElement('div');
    modal.className = 'snoz-lightbox';
    modal.innerHTML = `
      <div class="lightbox-backdrop" onclick="this.closest('.snoz-lightbox').remove()"></div>
      <div class="lightbox-content">
        <img src="${image.src}" alt="${image.alt || ''}" loading="lazy">
        <button class="lightbox-close" onclick="this.closest('.snoz-lightbox').remove()">&times;</button>
      </div>
    `;
    
    document.body.appendChild(modal);
    document.body.classList.add('lightbox-open');
    
    // Remove on escape key
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        modal.remove();
        document.body.classList.remove('lightbox-open');
        document.removeEventListener('keydown', handleEscape);
      }
    };
    
    document.addEventListener('keydown', handleEscape);
  }

  toggleLike(likeButton) {
    const currentLikes = parseInt(likeButton.textContent.match(/\d+/)[0]);
    const isLiked = likeButton.classList.contains('liked');
    
    if (isLiked) {
      likeButton.textContent = `♡ ${currentLikes - 1}`;
      likeButton.classList.remove('liked');
    } else {
      likeButton.textContent = `♥ ${currentLikes + 1}`;
      likeButton.classList.add('liked');
    }
    
    // Add heart animation
    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    heart.textContent = '♥';
    likeButton.appendChild(heart);
    
    setTimeout(() => heart.remove(), 1000);
  }
}

// Mobile menu functionality
class MobileMenu {
  constructor() {
    this.menuToggle = document.querySelector('.menu-toggle');
    this.nav = document.querySelector('.nav');
    this.bindEvents();
  }

  bindEvents() {
    if (this.menuToggle) {
      this.menuToggle.addEventListener('click', () => {
        this.toggleMenu();
      });
    }

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.header-content') && this.nav?.classList.contains('active')) {
        this.closeMenu();
      }
    });
  }

  toggleMenu() {
    if (this.nav) {
      this.nav.classList.toggle('active');
      this.menuToggle.setAttribute('aria-expanded', 
        this.nav.classList.contains('active') ? 'true' : 'false'
      );
    }
  }

  closeMenu() {
    if (this.nav) {
      this.nav.classList.remove('active');
      this.menuToggle.setAttribute('aria-expanded', 'false');
    }
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new CartManager();
  new SNOZGallery();
  new MobileMenu();
});

// Export for potential use in other scripts
window.SNOZTheme = {
  CartManager,
  SNOZGallery,
  MobileMenu
};