// Cart Page JavaScript - Integrated with Paystack

document.addEventListener('DOMContentLoaded', function() {
    initializeCartPage();
    initializePaystackIntegration();
});

let cart = JSON.parse(localStorage.getItem('snoz-cart')) || [];
let snozCart; // Will be initialized with Paystack integration

// Initialize cart page functionality
function initializeCartPage() {
    updateCartDisplay();
    setupEventListeners();
    updateCartCount();
}

// Initialize Paystack integration
function initializePaystackIntegration() {
    // Wait for DOM to be ready and give Paystack time to load
    setTimeout(() => {
        try {
            if (typeof SnozArtCart !== 'undefined') {
                // Initialize the enhanced cart with Paystack
                snozCart = new SnozArtCart();
                console.log('✅ Paystack integration initialized successfully');
                
                // Show success notification briefly
                showNotification('💳 Payment system ready!', 'success');
            } else {
                console.warn('⚠️ SnozArtCart class not available, retrying...');
                // Retry after a longer delay
                setTimeout(() => {
                    if (typeof SnozArtCart !== 'undefined') {
                        snozCart = new SnozArtCart();
                        console.log('✅ Paystack integration initialized on retry');
                        showNotification('💳 Payment system ready!', 'success');
                    } else {
                        console.error('❌ SnozArtCart still not available');
                        showNotification('⚠️ Payment system loading...', 'warning');
                    }
                }, 3000);
            }
        } catch (error) {
            console.error('❌ Failed to initialize Paystack:', error);
            showNotification('⚠️ Payment system temporarily unavailable. Please refresh the page.', 'warning');
        }
    }, 2000); // Give more time for scripts to load
}

// Setup event listeners
function setupEventListeners() {
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }
    
    // Add test button listener
    const testBtn = document.getElementById('testPaystackBtn');
    if (testBtn) {
        testBtn.addEventListener('click', testPaystackSimple);
    }
}

// Simple Paystack test function
function testPaystackSimple() {
    console.log('🧪 Testing Paystack integration...');
    console.log('PaystackPop available:', typeof PaystackPop !== 'undefined');
    
    if (typeof PaystackPop === 'undefined') {
        showNotification('❌ PaystackPop not loaded. Check console for details.', 'error');
        console.error('PaystackPop is not defined. Script may not have loaded.');
        return;
    }
    
    try {
        // Convert $1 to NGN (1 USD ≈ 1600 NGN)
        const usdAmount = 1;
        const ngnAmount = usdAmount * 1600; // ₦1,600
        
        const handler = PaystackPop.setup({
            key: 'pk_live_204d25ffd08f7b6071dbcca96d3e10773c1e9319',
            email: 'test@example.com',
            amount: ngnAmount * 100, // Convert to kobo (₦1,600 = 160,000 kobo)
            currency: 'NGN',
            channels: ['card', 'bank', 'ussd', 'mobile_money'], // Enable all payment methods including cards
            ref: 'TEST_' + Date.now(),
            metadata: {
                custom_fields: [
                    {
                        display_name: "Original Amount",
                        variable_name: "original_amount_usd",
                        value: `$${usdAmount.toFixed(2)} (₦${ngnAmount.toLocaleString()})`
                    },
                    {
                        display_name: "Test Purpose",
                        variable_name: "test_purpose",
                        value: "Card payment test for SNOZ Art"
                    }
                ]
            },
            callback: function(response) {
                showNotification(`✅ Test Payment Success! Ref: ${response.reference}`, 'success');
                showNotification(`💳 Payment processed: ₦${ngnAmount.toLocaleString()} (≈$${usdAmount})`, 'info');
                console.log('Payment response:', response);
            },
            onClose: function() {
                showNotification('🔒 Test payment window closed', 'info');
            }
        });
        
        handler.openIframe();
        showNotification(`🚀 Opening test payment: ₦${ngnAmount.toLocaleString()} (≈$${usdAmount})`, 'info');
        console.log(`Testing with amount: $${usdAmount} USD = ₦${ngnAmount} NGN = ${ngnAmount * 100} kobo`);
    } catch (error) {
        showNotification(`❌ Test failed: ${error.message}`, 'error');
        console.error('Paystack test error:', error);
    }
}

// Handle checkout button click
function handleCheckout() {
    console.log('🛒 Checkout initiated');
    console.log('Cart contents:', cart);
    console.log('Paystack integration available:', !!snozCart);
    console.log('PaystackPop available:', typeof PaystackPop !== 'undefined');
    
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'warning');
        return;
    }

    // Check if Paystack integration is available
    if (snozCart && typeof snozCart.startCheckoutProcess === 'function') {
        console.log('🚀 Starting Paystack checkout process');
        snozCart.cart = cart; // Sync cart data
        
        // Double-check that Paystack script is loaded
        if (typeof PaystackPop === 'undefined') {
            console.warn('⚠️ PaystackPop not loaded, attempting to reload script');
            loadPaystackAndRetry();
            return;
        }
        
        snozCart.startCheckoutProcess();
    } else {
        console.warn('⚠️ Paystack not available, trying to initialize');
        // Try to initialize Paystack again
        attemptPaystackInit();
    }
}

// Function to load Paystack script and retry checkout
function loadPaystackAndRetry() {
    showNotification('🔄 Loading payment system...', 'info');
    
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.onload = () => {
        console.log('✅ Paystack script loaded');
        // Try to initialize again
        setTimeout(() => {
            try {
                if (typeof SnozArtCart !== 'undefined') {
                    snozCart = new SnozArtCart();
                    showNotification('💳 Payment system ready! Click checkout again.', 'success');
                } else {
                    showFallbackCheckout();
                }
            } catch (error) {
                console.error('Failed to initialize after loading:', error);
                showFallbackCheckout();
            }
        }, 1000);
    };
    script.onerror = () => {
        console.error('❌ Failed to load Paystack script');
        showFallbackCheckout();
    };
    document.head.appendChild(script);
}

// Attempt to initialize Paystack
function attemptPaystackInit() {
    showNotification('🔄 Initializing payment system...', 'info');
    
    setTimeout(() => {
        try {
            if (typeof SnozArtCart !== 'undefined' && typeof PaystackPop !== 'undefined') {
                snozCart = new SnozArtCart();
                snozCart.cart = cart;
                snozCart.startCheckoutProcess();
                showNotification('💳 Payment system ready!', 'success');
            } else {
                console.error('Required classes/functions not available');
                showFallbackCheckout();
            }
        } catch (error) {
            console.error('Initialization failed:', error);
            showFallbackCheckout();
        }
    }, 2000);
}

// Fallback checkout method
function showFallbackCheckout() {
    const total = calculateTotal();
    
    const modal = document.createElement('div');
    modal.className = 'payment-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    `;
    
    modal.innerHTML = `
        <div class="payment-modal-content" style="
            background: white;
            padding: 2rem;
            border-radius: 15px;
            max-width: 500px;
            width: 90%;
            text-align: center;
        ">
            <h3>⚠️ Payment System Loading</h3>
            <p>The payment system is currently loading. Please try one of these options:</p>
            
            <div style="margin: 2rem 0; padding: 1rem; background: #f8f9fa; border-radius: 8px;">
                <strong>Your Order Summary:</strong><br>
                Items: ${cart.length}<br>
                Subtotal: $${total.subtotal.toFixed(2)}<br>
                Shipping: ${total.freeShipping ? 'FREE' : '$' + total.shipping.toFixed(2)}<br>
                <strong>Total: $${total.total.toFixed(2)}</strong>
            </div>
            
            <div style="display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center;">
                <button class="btn" onclick="location.reload()" style="
                    background: linear-gradient(135deg, #007bff, #0056b3);
                    color: white;
                    border: none;
                    padding: 0.75rem 1.5rem;
                    border-radius: 8px;
                    cursor: pointer;
                ">🔄 Refresh & Try Again</button>
                
                <button class="btn" onclick="window.location.href='international-payment.html'" style="
                    background: linear-gradient(135deg, #28a745, #20c997);
                    color: white;
                    border: none;
                    padding: 0.75rem 1.5rem;
                    border-radius: 8px;
                    cursor: pointer;
                ">🌍 International Payment Options</button>
                
                <button class="btn btn-outline" onclick="this.closest('.payment-modal').remove()" style="
                    background: none;
                    color: #6c757d;
                    border: 2px solid #6c757d;
                    padding: 0.75rem 1.5rem;
                    border-radius: 8px;
                    cursor: pointer;
                ">Close</button>
            </div>
            
            <div style="margin-top: 1.5rem; font-size: 0.9rem; color: #6c757d;">
                <p>🔒 Your cart is saved. You can also contact us directly to complete your purchase.</p>
                <p>Email: support@snoz.store | Phone: (555) 123-4567</p>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal when clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Test Paystack directly with minimal setup
window.testPaystackDirectly = function() {
    if (typeof PaystackPop === 'undefined') {
        showNotification('❌ Paystack script not loaded. Please refresh the page.', 'error');
        return;
    }
    
    const total = calculateTotal();
    const reference = 'SNOZ_MANUAL_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    
    // Convert USD to NGN
    const usdToNgnRate = 1600;
    const ngnAmount = total.total * usdToNgnRate;
    
    try {
        const handler = PaystackPop.setup({
            key: 'pk_live_204d25ffd08f7b6071dbcca96d3e10773c1e9319',
            email: 'customer@example.com', // You can prompt for this
            amount: Math.round(ngnAmount * 100), // Convert to kobo
            currency: 'NGN',
            channels: ['card', 'bank', 'ussd', 'mobile_money'], // Enable all payment methods
            ref: reference,
            metadata: {
                custom_fields: [
                    {
                        display_name: "Original USD Amount",
                        variable_name: "original_usd_amount",
                        value: `$${total.total.toFixed(2)}`
                    },
                    {
                        display_name: "NGN Equivalent", 
                        variable_name: "ngn_amount",
                        value: `₦${ngnAmount.toLocaleString()}`
                    }
                ]
            },
            callback: function(response) {
                document.querySelector('.payment-modal').remove();
                showNotification(`✅ Payment Success! Reference: ${response.reference}`, 'success');
                showNotification(`💰 Paid: ₦${ngnAmount.toLocaleString()} (≈$${total.total.toFixed(2)})`, 'info');
                // Clear cart on success
                cart = [];
                localStorage.setItem('snoz-cart', JSON.stringify(cart));
                updateCartDisplay();
                updateCartCount();
            },
            onClose: function() {
                showNotification('⚠️ Payment cancelled', 'warning');
            }
        });
        
        handler.openIframe();
        showNotification(`🚀 Opening payment: ₦${ngnAmount.toLocaleString()} (≈$${total.total.toFixed(2)})`, 'info');
    } catch (error) {
        showNotification(`❌ Error: ${error.message}`, 'error');
        console.error('Direct payment error:', error);
    }
};

// Add item to cart (for recommended items)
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
    
    // Sync with Paystack cart if available
    if (snozCart) {
        snozCart.cart = cart;
        snozCart.saveCart();
    }
    
    updateCartDisplay();
    updateCartCount();
    showNotification(`"${name}" added to your collection!`, 'success');
}

// Remove item from cart
function removeFromCart(itemId) {
    const itemIndex = cart.findIndex(item => item.id === itemId);
    
    if (itemIndex > -1) {
        const removedItem = cart.splice(itemIndex, 1)[0];
        localStorage.setItem('snoz-cart', JSON.stringify(cart));
        
        // Sync with Paystack cart if available
        if (snozCart) {
            snozCart.cart = cart;
            snozCart.saveCart();
        }
        
        updateCartDisplay();
        updateCartCount();
        showNotification(`"${removedItem.name}" removed from cart`, 'info');
    }
}

// Calculate totals with shipping logic
function calculateTotal() {
    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    
    // Special shipping logic
    const hasSpecialItem = cart.some(item => item.id === 100); // Dual Reality special offer
    let shipping = 0;
    
    if (hasSpecialItem && subtotal <= 50) {
        // Special $1 item gets free shipping when total is low
        shipping = 0;
    } else if (subtotal >= 100) {
        // Free shipping for orders over $100
        shipping = 0;
    } else {
        // Standard shipping
        shipping = 15;
    }
    
    return {
        subtotal: subtotal,
        shipping: shipping,
        total: subtotal + shipping,
        freeShipping: shipping === 0
    };
}

// Update cart display
function updateCartDisplay() {
    const cartItemsList = document.getElementById('cartItemsList');
    const emptyCart = document.getElementById('emptyCart');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (cart.length === 0) {
        cartItemsList.style.display = 'none';
        emptyCart.style.display = 'block';
        checkoutBtn.disabled = true;
    } else {
        cartItemsList.style.display = 'block';
        emptyCart.style.display = 'none';
        checkoutBtn.disabled = false;
        
        cartItemsList.innerHTML = cart.map(item => {
            const isSpecialOffer = item.id === 100;
            return `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-details">
                        <div class="cart-item-title">${item.name}</div>
                        ${isSpecialOffer ? '<div class="special-item-badge">🎉 SPECIAL $1 OFFER</div>' : ''}
                        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                        <div class="cart-item-meta">
                            Added: ${new Date(item.addedAt).toLocaleDateString()}
                            ${isSpecialOffer ? ' • Free Shipping Included!' : ''}
                        </div>
                        <div class="cart-item-actions">
                            <button class="remove-btn" onclick="removeFromCart(${item.id})">
                                🗑️ Remove
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    updateSummary();
}

// Update order summary
function updateSummary() {
    const totals = calculateTotal();
    
    document.getElementById('subtotalAmount').textContent = `$${totals.subtotal.toFixed(2)}`;
    document.getElementById('shippingAmount').textContent = totals.freeShipping ? 'FREE' : `$${totals.shipping.toFixed(2)}`;
    document.getElementById('totalAmount').textContent = `$${totals.total.toFixed(2)}`;
    
    const freeShippingNotice = document.getElementById('freeShippingNotice');
    if (totals.freeShipping) {
        freeShippingNotice.style.display = 'block';
        const hasSpecialItem = cart.some(item => item.id === 100);
        if (hasSpecialItem) {
            freeShippingNotice.querySelector('small').textContent = 'Special $1 offer includes free shipping!';
        } else {
            freeShippingNotice.querySelector('small').textContent = 'Order over $100 qualifies for free shipping';
        }
    } else {
        freeShippingNotice.style.display = 'none';
    }
}

// Update cart count in header
function updateCartCount() {
    const cartCountElement = document.getElementById('cartCount');
    if (cartCountElement) {
        cartCountElement.textContent = cart.length;
    }
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    const typeIcons = {
        success: '✅',
        warning: '⚠️',
        error: '❌',
        info: 'ℹ️'
    };
    
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${typeIcons[type] || 'ℹ️'}</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.closest('.notification').remove()">×</button>
        </div>
    `;
    
    // Apply styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 1000;
        animation: slideInRight 0.3s ease;
        max-width: 400px;
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }
    }, 5000);
}

function getNotificationColor(type) {
    const colors = {
        success: 'linear-gradient(135deg, #28a745, #20c997)',
        warning: 'linear-gradient(135deg, #ffc107, #fd7e14)',
        error: 'linear-gradient(135deg, #dc3545, #e83e8c)',
        info: 'linear-gradient(135deg, #17a2b8, #6f42c1)'
    };
    return colors[type] || colors.info;
}

// Add CSS for notifications
const notificationStyles = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: white;
        font-size: 1.2rem;
        cursor: pointer;
        margin-left: auto;
        opacity: 0.8;
        transition: opacity 0.2s ease;
    }
    
    .notification-close:hover {
        opacity: 1;
    }
`;

// Inject notification styles
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

// Export functions for global access
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;