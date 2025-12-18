// Global JavaScript for SNOZ Shopify theme
class SNOZTheme {
  constructor() {
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.initializeComponents();
    this.handleResponsiveImages();
    this.setupAccessibility();
    console.log('SNOZ Theme initialized');
  }

  setupEventListeners() {
    // Mobile menu toggle
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-mobile-menu-toggle]')) {
        this.toggleMobileMenu();
      }
    });

    // Cart drawer toggle
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-cart-drawer-toggle]')) {
        this.toggleCartDrawer();
      }
    });

    // Modal handling
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-modal-close]') || e.target.matches('.modal-overlay')) {
        this.closeModal();
      }
    });

    // Form enhancements
    document.addEventListener('submit', (e) => {
      if (e.target.matches('[data-ajax-form]')) {
        this.handleAjaxForm(e);
      }
    });
  }

  initializeComponents() {
    this.initLazyLoading();
    this.initScrollEffects();
    this.initProductForms();
  }

  toggleMobileMenu() {
    const menu = document.querySelector('[data-mobile-menu]');
    const toggle = document.querySelector('[data-mobile-menu-toggle]');
    
    if (menu && toggle) {
      const isOpen = menu.classList.contains('is-open');
      menu.classList.toggle('is-open', !isOpen);
      toggle.classList.toggle('is-active', !isOpen);
      document.body.classList.toggle('menu-open', !isOpen);
    }
  }

  toggleCartDrawer() {
    const drawer = document.querySelector('[data-cart-drawer]');
    if (drawer) {
      const isOpen = drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', !isOpen);
      document.body.classList.toggle('drawer-open', !isOpen);
      
      window.PubSub.publish(isOpen ? 'drawer:closed' : 'drawer:opened', 'cart');
    }
  }

  closeModal() {
    const modals = document.querySelectorAll('.modal.is-open');
    modals.forEach(modal => {
      modal.classList.remove('is-open');
      document.body.classList.remove('modal-open');
    });
  }

  handleAjaxForm(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    
    // Add loading state
    form.classList.add('is-loading');
    
    fetch(form.action, {
      method: 'POST',
      body: formData,
      headers: {
        'X-Requested-With': 'XMLHttpRequest'
      }
    })
    .then(response => response.json())
    .then(data => {
      form.classList.remove('is-loading');
      window.PubSub.publish('form:submitted', { form, data });
    })
    .catch(error => {
      form.classList.remove('is-loading');
      console.error('Form submission error:', error);
    });
  }

  initLazyLoading() {
    if ('IntersectionObserver' in window) {
      const images = document.querySelectorAll('[data-lazy]');
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.lazy;
            img.classList.remove('lazy');
            imageObserver.unobserve(img);
          }
        });
      });

      images.forEach(img => imageObserver.observe(img));
    }
  }

  initScrollEffects() {
    const header = document.querySelector('[data-header]');
    let lastScrollY = window.scrollY;

    const handleScroll = window.theme.utils.throttle(() => {
      const currentScrollY = window.scrollY;
      
      if (header) {
        header.classList.toggle('is-scrolled', currentScrollY > 50);
        header.classList.toggle('is-hidden', currentScrollY > lastScrollY && currentScrollY > 100);
      }
      
      lastScrollY = currentScrollY;
    }, 100);

    window.addEventListener('scroll', handleScroll);
  }

  initProductForms() {
    const productForms = document.querySelectorAll('[data-product-form]');
    
    productForms.forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.addToCart(form);
      });
    });
  }

  addToCart(form) {
    const formData = new FormData(form);
    form.classList.add('is-loading');
    
    fetch('/cart/add.js', {
      method: 'POST',
      body: formData
    })
    .then(response => response.json())
    .then(data => {
      form.classList.remove('is-loading');
      this.updateCartCount();
      window.PubSub.publish('product:added', data);
    })
    .catch(error => {
      form.classList.remove('is-loading');
      console.error('Add to cart error:', error);
    });
  }

  updateCartCount() {
    fetch('/cart.js')
    .then(response => response.json())
    .then(cart => {
      const countElements = document.querySelectorAll('[data-cart-count]');
      countElements.forEach(el => {
        el.textContent = cart.item_count;
      });
      window.PubSub.publish('cart:updated', cart);
    });
  }

  handleResponsiveImages() {
    const images = document.querySelectorAll('[data-responsive-image]');
    images.forEach(img => {
      if (img.dataset.sizes) {
        img.sizes = img.dataset.sizes;
      }
    });
  }

  setupAccessibility() {
    // Focus management
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeModal();
        this.closeMobileMenu();
      }
    });

    // Skip to content link
    const skipLink = document.querySelector('[data-skip-to-content]');
    if (skipLink) {
      skipLink.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(skipLink.getAttribute('href'));
        if (target) {
          target.focus();
          target.scrollIntoView();
        }
      });
    }
  }

  closeMobileMenu() {
    const menu = document.querySelector('[data-mobile-menu]');
    const toggle = document.querySelector('[data-mobile-menu-toggle]');
    
    if (menu && menu.classList.contains('is-open')) {
      menu.classList.remove('is-open');
      if (toggle) toggle.classList.remove('is-active');
      document.body.classList.remove('menu-open');
    }
  }
}

// Initialize theme when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new SNOZTheme());
} else {
  new SNOZTheme();
}

// Export for external access
window.SNOZTheme = SNOZTheme;