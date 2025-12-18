// PubSub system for SNOZ Shopify theme
window.PubSub = (function() {
  const events = {};

  function subscribe(event, callback) {
    if (!events[event]) {
      events[event] = [];
    }
    events[event].push(callback);
    
    return {
      unsubscribe: function() {
        events[event] = events[event].filter(cb => cb !== callback);
      }
    };
  }

  function publish(event, data) {
    if (!events[event]) return;
    
    events[event].forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in event callback:', error);
      }
    });
  }

  function unsubscribe(event, callback) {
    if (!events[event]) return;
    events[event] = events[event].filter(cb => cb !== callback);
  }

  function clear(event) {
    if (event) {
      delete events[event];
    } else {
      Object.keys(events).forEach(key => delete events[key]);
    }
  }

  return {
    subscribe,
    publish,
    unsubscribe,
    clear
  };
})();

// Common theme events
window.PubSub.subscribe('cart:updated', function(cartData) {
  console.log('Cart updated:', cartData);
});

window.PubSub.subscribe('product:added', function(productData) {
  console.log('Product added to cart:', productData);
});

window.PubSub.subscribe('drawer:opened', function(drawerType) {
  console.log('Drawer opened:', drawerType);
});

window.PubSub.subscribe('drawer:closed', function(drawerType) {
  console.log('Drawer closed:', drawerType);
});

console.log('SNOZ Theme PubSub system loaded');