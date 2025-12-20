// Paystack Payment Integration for SNOZ Art Shop

class PaystackPayment {
    constructor(publicKey) {
        this.publicKey = publicKey;
        this.isTestMode = publicKey.startsWith('pk_test_');
        this.isReady = false;
        this.loadPaystackScript().then(() => {
            this.isReady = true;
        }).catch(error => {
            console.error('Paystack initialization failed:', error);
        });
    }

    loadPaystackScript() {
        return new Promise((resolve, reject) => {
            if (typeof PaystackPop !== 'undefined') {
                console.log('✅ Paystack already loaded');
                resolve();
                return;
            }

            if (!document.querySelector('script[src*="paystack"]')) {
                const script = document.createElement('script');
                script.src = 'https://js.paystack.co/v1/inline.js';
                script.onload = () => {
                    console.log('✅ Paystack script loaded successfully');
                    resolve();
                };
                script.onerror = () => {
                    console.error('❌ Failed to load Paystack script');
                    reject(new Error('Failed to load Paystack script'));
                };
                document.head.appendChild(script);
            } else {
                // Script tag exists, wait for it to load
                setTimeout(() => {
                    if (typeof PaystackPop !== 'undefined') {
                        console.log('✅ Paystack loaded from existing script');
                        resolve();
                    } else {
                        console.error('❌ Paystack script tag found but PaystackPop not available');
                        reject(new Error('Paystack script loaded but PaystackPop not available'));
                    }
                }, 1000);
            }
        });
    }

    async processPayment(orderData) {
        return new Promise((resolve, reject) => {
            try {
                // Check if Paystack is available
                if (typeof PaystackPop === 'undefined') {
                    console.error('❌ PaystackPop is not available');
                    reject(new Error('Paystack is not loaded. Please refresh the page and try again.'));
                    return;
                }

                // Log for debugging
                console.log('🔄 Processing payment with data:', orderData);
                
                // For Nigerian customers - use NGN with cards enabled
                // For international customers - they'll see local payment options or need manual processing
                const handler = PaystackPop.setup({
                    key: this.publicKey,
                    email: orderData.customer.email,
                    amount: Math.round(orderData.amount * 100), // Keep original amount in kobo
                    currency: 'NGN',
                    channels: ['card', 'bank', 'ussd', 'mobile_money', 'qr'], // All available channels
                    ref: orderData.reference,
                    metadata: {
                        custom_fields: [
                            {
                                display_name: "Customer Name",
                                variable_name: "customer_name",
                                value: orderData.customer.name
                            },
                            {
                                display_name: "Payment Note",
                                variable_name: "payment_note", 
                                value: "International cards may not be supported yet. Contact support for alternatives."
                            },
                            {
                                display_name: "Artwork Items",
                                variable_name: "artwork_items",
                                value: JSON.stringify(orderData.items.map(item => ({
                                    id: item.id,
                                    name: item.name,
                                    price: item.price,
                                    type: item.type || 'original'
                                })))
                            },
                            {
                                display_name: "Order Type",
                                variable_name: "order_type",
                                value: "art_purchase"
                            }
                        ]
                    },
                    callback: (response) => {
                        // Payment successful
                        resolve({
                            success: true,
                            reference: response.reference,
                            message: 'Payment completed successfully',
                            transactionId: response.trans || response.transaction
                        });
                    },
                    onClose: () => {
                        // Payment cancelled
                        resolve({
                            success: false,
                            cancelled: true,
                            message: 'Payment was cancelled'
                        });
                    }
                });

                handler.openIframe();
            } catch (error) {
                reject({
                    success: false,
                    error: error.message,
                    message: 'Failed to initialize payment'
                });
            }
        });
    }

    generateReference() {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        return `SNOZ_ART_${timestamp}_${random}`;
    }

    // Verify payment on server (this would typically be done on your backend)
    async verifyPayment(reference) {
        // In a real application, this verification should be done on your server
        // This is a placeholder for demonstration
        try {
            const response = await fetch(`/api/verify-payment/${reference}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.secretKey}`, // Use secret key on server only
                    'Content-Type': 'application/json'
                }
            });
            
            return await response.json();
        } catch (error) {
            console.error('Payment verification failed:', error);
            return { success: false, message: 'Payment verification failed' };
        }
    }

    // Format amount for display
    formatAmount(amount, currency = 'USD') {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency
        }).format(amount);
    }
}

// Enhanced Cart with Paystack Integration
class SnozArtCart {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('snoz-cart')) || [];
        this.paystack = new PaystackPayment('pk_live_204d25ffd08f7b6071dbcca96d3e10773c1e9319'); // Live Paystack key
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Listen for checkout events
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('checkout-btn')) {
                e.preventDefault();
                this.startCheckoutProcess();
            }
        });
    }

    addToCart(item) {
        const existingItem = this.cart.find(cartItem => cartItem.id === item.id);
        
        if (existingItem) {
            this.showNotification('Item already in cart!', 'warning');
            return;
        }

        this.cart.push({
            ...item,
            addedAt: new Date().toISOString(),
            reference: this.paystack.generateReference()
        });

        this.saveCart();
        this.updateCartDisplay();
        this.showNotification(`"${item.name}" added to cart!`, 'success');
    }

    removeFromCart(itemId) {
        this.cart = this.cart.filter(item => item.id !== itemId);
        this.saveCart();
        this.updateCartDisplay();
        this.showNotification('Item removed from cart', 'info');
    }

    clearCart() {
        this.cart = [];
        this.saveCart();
        this.updateCartDisplay();
        this.showNotification('Cart cleared', 'info');
    }

    saveCart() {
        localStorage.setItem('snoz-cart', JSON.stringify(this.cart));
    }

    getCartTotal() {
        return this.cart.reduce((total, item) => total + item.price, 0);
    }

    async startCheckoutProcess() {
        if (this.cart.length === 0) {
            this.showNotification('Your cart is empty!', 'warning');
            return;
        }

        // Check if Paystack is ready
        if (!this.paystack.isReady || typeof PaystackPop === 'undefined') {
            this.showNotification('Payment system is still loading. Please wait a moment and try again.', 'warning');
            
            // Try to wait for Paystack to load
            setTimeout(() => {
                if (typeof PaystackPop !== 'undefined') {
                    this.paystack.isReady = true;
                    this.showNotification('Payment system ready! Please try again.', 'success');
                } else {
                    this.showNotification('Payment system unavailable. Please refresh the page.', 'error');
                }
            }, 2000);
            return;
        }

        // Show customer info form
        this.showCustomerForm();
    }

    showCustomerForm() {
        const modal = document.createElement('div');
        modal.className = 'payment-modal';
        
        // Calculate shipping
        const hasSpecialItem = this.cart.some(item => item.id === 100);
        const cartTotal = this.getCartTotal();
        const shippingCost = hasSpecialItem && cartTotal <= 50 ? 0 : (cartTotal > 100 ? 0 : 15);
        const finalTotal = cartTotal + shippingCost;
        
        modal.innerHTML = `
            <div class="payment-modal-content">
                <h3>🎨 Complete Your Art Purchase</h3>
                <p>You're about to purchase ${this.cart.length} artwork(s)</p>
                ${hasSpecialItem ? '<div class="special-offer-notice">🎉 Special $1 item with FREE SHIPPING included!</div>' : ''}
                
                <div class="payment-notice" style="background: #fff3cd; border: 1px solid #ffc107; border-radius: 8px; padding: 1rem; margin: 1rem 0;">
                    <strong>💳 Payment Options:</strong><br>
                    <div style="margin: 0.5rem 0;">
                        ✅ <strong>Nigerian Customers:</strong> Cards, Bank Transfer, USSD<br>
                        ⚠️ <strong>International Customers:</strong> Limited card support (merchant approval pending)
                    </div>
                    <div style="background: #e8f5e8; padding: 0.5rem; border-radius: 4px; margin-top: 0.5rem;">
                        <strong>Alternative for International Payments:</strong><br>
                        • WhatsApp: +234-XXX-XXXX-XXX<br>
                        • Email: payment@snozart.com<br>
                        • PayPal: Available on request<br>
                        • Wire Transfer: Details provided after order
                    </div>
                </div>
                
                <form id="customerForm" class="customer-form">`
                    <div class="form-group">
                        <label for="customerName">Full Name *</label>
                        <input type="text" id="customerName" name="name" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="customerEmail">Email Address *</label>
                        <input type="email" id="customerEmail" name="email" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="customerPhone">Phone Number</label>
                        <input type="tel" id="customerPhone" name="phone">
                    </div>
                    
                    <div class="form-group">
                        <label for="shippingAddress">Shipping Address *</label>
                        <textarea id="shippingAddress" name="address" rows="3" required></textarea>
                    </div>

                    <div class="order-summary">
                        <h4>Order Summary:</h4>
                        ${this.cart.map(item => `
                            <div class="order-item">
                                <span>${item.name} ${item.id === 100 ? '(🎉 Special Offer)' : ''}</span>
                                <span>${this.paystack.formatAmount(item.price)}</span>
                            </div>
                        `).join('')}
                        
                        <div class="shipping-line">
                            <span>Shipping:</span>
                            <span>${shippingCost === 0 ? 'FREE' : this.paystack.formatAmount(shippingCost)}</span>
                        </div>
                        ${shippingCost === 0 ? '<div class="free-shipping-note">✅ Free shipping applied!</div>' : ''}
                        
                        <div class="order-total">
                            <strong>Total: ${this.paystack.formatAmount(finalTotal)}</strong>
                        </div>
                    </div>

                    <div class="payment-buttons">
                        <button type="submit" class="btn paystack-btn">
                            💳 Pay ${this.paystack.formatAmount(finalTotal)}
                        </button>
                        <button type="button" class="btn btn-outline" onclick="this.closest('.payment-modal').remove()">
                            Cancel
                        </button>
                    </div>
                </form>

                <div class="payment-security">
                    <p>🔒 Your payment is secured by Paystack</p>
                    <p>✓ SSL Encrypted • ✓ PCI Compliant • ✓ Bank-level Security</p>
                    ${hasSpecialItem ? '<p>✓ Special offer with instant digital delivery</p>' : ''}
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Handle form submission
        const form = modal.querySelector('#customerForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.processPaystackPayment(form, modal);
        });

        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    async processPaystackPayment(form, modal) {
        const formData = new FormData(form);
        const customerData = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            address: formData.get('address')
        };

        // Validate required fields
        if (!customerData.name || !customerData.email || !customerData.address) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }

        // Check if cart contains the special $1 item
        const hasSpecialItem = this.cart.some(item => item.id === 100);
        const cartTotal = this.getCartTotal();
        const shippingCost = hasSpecialItem && cartTotal <= 50 ? 0 : (cartTotal > 100 ? 0 : 15);
        const finalAmount = cartTotal + shippingCost;

        // Prepare order data for Paystack
        const orderData = {
            reference: this.paystack.generateReference(),
            amount: finalAmount,
            currency: 'NGN', // Keep as NGN but convert amounts
            customer: customerData,
            items: this.cart,
            shipping: {
                cost: shippingCost,
                free: shippingCost === 0,
                reason: hasSpecialItem ? 'Free shipping on special items' : (cartTotal > 100 ? 'Free shipping on orders over $100' : 'Standard shipping')
            },
            metadata: {
                order_type: 'art_purchase',
                shipping_address: customerData.address,
                has_special_item: hasSpecialItem,
                shipping_cost: shippingCost,
                original_currency: 'USD'
            }
        };

        try {
            // Show loading state
            const submitBtn = form.querySelector('.paystack-btn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '⏳ Processing...';
            submitBtn.disabled = true;

            // Process payment with Paystack
            const paymentResult = await this.paystack.processPayment(orderData);

            if (paymentResult.success) {
                // Payment successful
                modal.remove();
                this.handleSuccessfulPayment(paymentResult, orderData);
            } else if (paymentResult.cancelled) {
                // Payment cancelled
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                this.showNotification('Payment was cancelled', 'info');
            } else {
                // Payment failed
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                this.showNotification('Payment failed. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Payment error:', error);
            this.showNotification('Payment processing failed. Please try again.', 'error');
            
            // Reset button
            const submitBtn = form.querySelector('.paystack-btn');
            submitBtn.innerHTML = '💳 Pay with Paystack';
            submitBtn.disabled = false;
        }
    }

    handleSuccessfulPayment(paymentResult, orderData) {
        // Clear cart
        this.clearCart();

        // Show success message
        this.showSuccessModal(paymentResult, orderData);

        // In a real application, you would send order details to your server
        this.sendOrderToServer(paymentResult, orderData);
    }

    showSuccessModal(paymentResult, orderData) {
        const modal = document.createElement('div');
        modal.className = 'payment-modal success-modal';
        modal.innerHTML = `
            <div class="payment-modal-content success-content">
                <div class="success-icon">✅</div>
                <h3>🎉 Purchase Successful!</h3>
                <p>Thank you for your purchase, ${orderData.customer.name}!</p>
                
                <div class="transaction-details">
                    <h4>Transaction Details:</h4>
                    <p><strong>Reference:</strong> ${paymentResult.reference}</p>
                    <p><strong>Amount:</strong> ${this.paystack.formatAmount(orderData.amount)}</p>
                    <p><strong>Items:</strong> ${orderData.items.length} artwork(s)</p>
                </div>

                <div class="next-steps">
                    <h4>What's Next:</h4>
                    <p>📧 You'll receive a confirmation email shortly</p>
                    <p>🎨 Certificate of authenticity will be prepared</p>
                    <p>📦 Your artwork will be carefully packaged and shipped</p>
                    <p>📞 We'll contact you regarding delivery</p>
                </div>

                <button class="btn" onclick="this.closest('.payment-modal').remove()">
                    Close
                </button>
            </div>
        `;

        document.body.appendChild(modal);

        // Auto-remove after 10 seconds
        setTimeout(() => {
            if (modal.parentNode) {
                modal.remove();
            }
        }, 10000);
    }

    async sendOrderToServer(paymentResult, orderData) {
        try {
            // In a real application, send order details to your server
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    paymentReference: paymentResult.reference,
                    transactionId: paymentResult.transactionId,
                    customer: orderData.customer,
                    items: orderData.items,
                    amount: orderData.amount,
                    currency: orderData.currency,
                    timestamp: new Date().toISOString()
                })
            });

            if (response.ok) {
                console.log('Order successfully sent to server');
            }
        } catch (error) {
            console.error('Failed to send order to server:', error);
            // You might want to store the order locally and retry later
            this.storeOrderLocally(paymentResult, orderData);
        }
    }

    storeOrderLocally(paymentResult, orderData) {
        const orders = JSON.parse(localStorage.getItem('pending-orders') || '[]');
        orders.push({
            paymentResult,
            orderData,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('pending-orders', JSON.stringify(orders));
    }

    updateCartDisplay() {
        const cartCount = document.getElementById('cartCount');
        const cartItems = document.getElementById('cartItems');
        const cartTotal = document.getElementById('cartTotal');

        if (cartCount) {
            cartCount.textContent = this.cart.length;
        }

        if (cartItems) {
            cartItems.innerHTML = this.cart.length === 0 
                ? '<p>Your collection is empty</p>'
                : this.cart.map(item => `
                    <div class="cart-item">
                        <img src="${item.image}" alt="${item.name}">
                        <div class="cart-item-details">
                            <h4>${item.name}</h4>
                            <div class="cart-item-price">${this.paystack.formatAmount(item.price)}</div>
                        </div>
                        <button onclick="artCart.removeFromCart(${item.id})" class="remove-btn">Remove</button>
                    </div>
                `).join('');
        }

        if (cartTotal) {
            const total = this.getCartTotal();
            cartTotal.innerHTML = `
                <div style="font-size: 1.2rem; font-weight: bold;">Total: ${this.paystack.formatAmount(total)}</div>
                ${this.cart.length > 0 ? '<button class="btn checkout-btn">Proceed to Checkout</button>' : ''}
            `;
        }
    }

    showNotification(message, type = 'info') {
        // Remove existing notification
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        const colors = {
            success: '#00c851',
            warning: '#ff9800', 
            error: '#ff4444',
            info: '#2196F3'
        };

        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${colors[type] || colors.info};
            color: white;
            border-radius: 5px;
            font-weight: 500;
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    }
}

// Initialize cart when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.artCart = new SnozArtCart();
    
    // Add some CSS for payment modals
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes slideOut { from { transform: translateX(0); } to { transform: translateX(100%); } }
        
        .payment-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        }
        
        .payment-modal-content {
            background: white;
            padding: 2rem;
            border-radius: 15px;
            max-width: 500px;
            width: 90%;
            max-height: 90vh;
            overflow-y: auto;
        }
        
        .success-content {
            text-align: center;
        }
        
        .success-icon {
            font-size: 3rem;
            margin-bottom: 1rem;
        }
        
        .customer-form .form-group {
            margin-bottom: 1rem;
        }
        
        .customer-form label {
            display: block;
            margin-bottom: 0.5rem;
            font-weight: 500;
            color: #333;
        }
        
        .customer-form input,
        .customer-form textarea {
            width: 100%;
            padding: 0.8rem;
            border: 2px solid #ddd;
            border-radius: 5px;
            font-size: 1rem;
        }
        
        .customer-form input:focus,
        .customer-form textarea:focus {
            outline: none;
            border-color: #00c851;
        }
        
        .order-summary {
            background: #f8f9fa;
            padding: 1rem;
            border-radius: 5px;
            margin: 1rem 0;
        }
        
        .order-item {
            display: flex;
            justify-content: space-between;
            margin: 0.5rem 0;
        }
        
        .order-total {
            border-top: 2px solid #ddd;
            padding-top: 0.5rem;
            margin-top: 0.5rem;
        }
        
        .payment-buttons {
            display: flex;
            gap: 1rem;
            margin-top: 1.5rem;
        }
        
        .paystack-btn {
            background: #00c851 !important;
            flex: 1;
        }
        
        .payment-security {
            text-align: center;
            margin-top: 1.5rem;
            padding-top: 1rem;
            border-top: 1px solid #eee;
        }
        
        .payment-security p {
            margin: 0.25rem 0;
            color: #666;
            font-size: 0.9rem;
        }
        
        .transaction-details,
        .next-steps {
            background: #f8f9fa;
            padding: 1rem;
            border-radius: 5px;
            margin: 1rem 0;
            text-align: left;
        }
        
        .special-offer-notice {
            background: linear-gradient(135deg, #ff6b35, #ff5722);
            color: white;
            padding: 1rem;
            border-radius: 10px;
            text-align: center;
            margin: 1rem 0;
            font-weight: bold;
            animation: pulse 2s infinite;
        }
        
        .shipping-line {
            display: flex;
            justify-content: space-between;
            padding: 0.5rem 0;
            border-bottom: 1px solid #eee;
            font-weight: 500;
        }
        
        .free-shipping-note {
            color: #00c851;
            font-weight: bold;
            text-align: center;
            padding: 0.5rem;
            background: rgba(0, 200, 81, 0.1);
            border-radius: 5px;
            margin: 0.5rem 0;
        }
        
        .remove-btn {
            background: #ff4444;
            color: white;
            border: none;
            padding: 0.5rem 1rem;
            border-radius: 3px;
            cursor: pointer;
        }
    `;
    document.head.appendChild(style);
});

// Global function for adding items to cart (backward compatibility)
function addToCart(id, name, price, image) {
    if (window.artCart) {
        window.artCart.addToCart({ id, name, price, image });
    }
}