// Constants for SNOZ Shopify theme
window.Shopify = window.Shopify || {};
window.theme = window.theme || {};

// Theme configuration
window.theme.settings = {
  cartType: 'drawer',
  isCustomerLoggedIn: false,
  moneyFormat: '${{amount}}',
  shopCurrency: 'USD'
};

// Common selectors
window.theme.selectors = {
  customerLoginForm: '#CustomerLoginForm',
  customerRecoverForm: '#RecoverPassword',
  cartDrawer: '#CartDrawer',
  cartDrawerContent: '#CartDrawer-Content',
  cartCount: '#cart-count',
  header: '#shopify-section-header'
};

// Media queries
window.theme.mediaQueries = {
  mobile: window.matchMedia('(max-width: 749px)'),
  tablet: window.matchMedia('(min-width: 750px) and (max-width: 989px)'),
  desktop: window.matchMedia('(min-width: 990px)')
};

// Theme functions
window.theme.utils = {
  debounce: function(func, wait, immediate) {
    let timeout;
    return function executedFunction() {
      const context = this;
      const args = arguments;
      const later = function() {
        timeout = null;
        if (!immediate) func.apply(context, args);
      };
      const callNow = immediate && !timeout;
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
      if (callNow) func.apply(context, args);
    };
  },
  
  throttle: function(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    }
  }
};

console.log('SNOZ Theme constants loaded');