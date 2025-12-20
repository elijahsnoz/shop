// Currency Conversion System for SNOZ Art Store

class CurrencyConverter {
    constructor() {
        this.baseCurrency = 'USD';
        this.currentCurrency = localStorage.getItem('selectedCurrency') || 'USD';
        this.rates = {};
        this.supportedCurrencies = {
            'USD': { symbol: '$', name: 'US Dollar' },
            'EUR': { symbol: '€', name: 'Euro' },
            'GBP': { symbol: '£', name: 'British Pound' },
            'JPY': { symbol: '¥', name: 'Japanese Yen' },
            'CAD': { symbol: 'C$', name: 'Canadian Dollar' },
            'AUD': { symbol: 'A$', name: 'Australian Dollar' },
            'NGN': { symbol: '₦', name: 'Nigerian Naira' },
            'ZAR': { symbol: 'R', name: 'South African Rand' },
            'KES': { symbol: 'KSh', name: 'Kenyan Shilling' },
            'GHS': { symbol: '₵', name: 'Ghanaian Cedi' }
        };
        
        this.loadExchangeRates();
        this.initializeCurrencySelector();
        this.updateAllPrices();
    }

    async loadExchangeRates() {
        try {
            // Free exchange rate API
            const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
            const data = await response.json();
            this.rates = data.rates;
            
            // Add USD as base rate
            this.rates.USD = 1;
            
            console.log('✅ Exchange rates loaded:', this.rates);
            this.updateAllPrices();
        } catch (error) {
            console.warn('⚠️ Failed to load live rates, using fallback rates');
            // Fallback exchange rates (approximate)
            this.rates = {
                USD: 1,
                EUR: 0.85,
                GBP: 0.73,
                JPY: 110,
                CAD: 1.25,
                AUD: 1.35,
                NGN: 1600,
                ZAR: 15,
                KES: 110,
                GHS: 12
            };
            this.updateAllPrices();
        }
    }

    initializeCurrencySelector() {
        // Add currency selector to header
        const nav = document.querySelector('.nav-menu');
        if (nav) {
            const currencySelector = document.createElement('li');
            currencySelector.innerHTML = `
                <div class="currency-selector">
                    <button id="currencyBtn" class="currency-btn">
                        ${this.supportedCurrencies[this.currentCurrency].symbol} ${this.currentCurrency}
                    </button>
                    <div id="currencyDropdown" class="currency-dropdown">
                        ${Object.entries(this.supportedCurrencies).map(([code, info]) => `
                            <div class="currency-option" data-currency="${code}">
                                <span class="currency-symbol">${info.symbol}</span>
                                <span class="currency-code">${code}</span>
                                <span class="currency-name">${info.name}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            nav.appendChild(currencySelector);

            // Add event listeners
            this.setupCurrencyEvents();
            this.addCurrencyStyles();
        }
    }

    setupCurrencyEvents() {
        const currencyBtn = document.getElementById('currencyBtn');
        const currencyDropdown = document.getElementById('currencyDropdown');
        
        if (currencyBtn && currencyDropdown) {
            currencyBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                currencyDropdown.classList.toggle('show');
            });

            // Close dropdown when clicking outside
            document.addEventListener('click', () => {
                currencyDropdown.classList.remove('show');
            });

            // Currency selection
            currencyDropdown.addEventListener('click', (e) => {
                e.stopPropagation();
                const option = e.target.closest('.currency-option');
                if (option) {
                    const newCurrency = option.dataset.currency;
                    this.changeCurrency(newCurrency);
                    currencyDropdown.classList.remove('show');
                }
            });
        }
    }

    addCurrencyStyles() {
        if (!document.querySelector('#currencyStyles')) {
            const styles = document.createElement('style');
            styles.id = 'currencyStyles';
            styles.textContent = `
                .currency-selector {
                    position: relative;
                }
                
                .currency-btn {
                    background: linear-gradient(135deg, #007bff, #0056b3);
                    color: white;
                    border: none;
                    padding: 0.5rem 1rem;
                    border-radius: 20px;
                    cursor: pointer;
                    font-size: 0.9rem;
                    font-weight: bold;
                    transition: all 0.3s ease;
                }
                
                .currency-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 5px 15px rgba(0,123,255,0.3);
                }
                
                .currency-dropdown {
                    position: absolute;
                    top: 100%;
                    right: 0;
                    background: white;
                    border: 2px solid #e9ecef;
                    border-radius: 10px;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.15);
                    min-width: 250px;
                    max-height: 300px;
                    overflow-y: auto;
                    z-index: 1000;
                    display: none;
                }
                
                .currency-dropdown.show {
                    display: block;
                    animation: slideDown 0.3s ease;
                }
                
                @keyframes slideDown {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                
                .currency-option {
                    padding: 0.75rem 1rem;
                    cursor: pointer;
                    border-bottom: 1px solid #f8f9fa;
                    transition: background 0.3s ease;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                }
                
                .currency-option:hover {
                    background: #f8f9fa;
                }
                
                .currency-option:last-child {
                    border-bottom: none;
                }
                
                .currency-symbol {
                    font-weight: bold;
                    font-size: 1.1rem;
                    color: #007bff;
                    min-width: 30px;
                }
                
                .currency-code {
                    font-weight: bold;
                    color: #333;
                    min-width: 40px;
                }
                
                .currency-name {
                    color: #666;
                    font-size: 0.9rem;
                }
                
                .currency-indicator {
                    background: linear-gradient(135deg, #28a745, #20c997);
                    color: white;
                    padding: 0.2rem 0.5rem;
                    border-radius: 15px;
                    font-size: 0.8rem;
                    font-weight: bold;
                    margin-left: 0.5rem;
                }
                
                @media (max-width: 768px) {
                    .currency-dropdown {
                        position: fixed;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        width: 90%;
                        max-width: 300px;
                    }
                    
                    .currency-btn {
                        font-size: 0.8rem;
                        padding: 0.4rem 0.8rem;
                    }
                }
            `;
            document.head.appendChild(styles);
        }
    }

    changeCurrency(newCurrency) {
        this.currentCurrency = newCurrency;
        localStorage.setItem('selectedCurrency', newCurrency);
        
        // Update currency button
        const currencyBtn = document.getElementById('currencyBtn');
        if (currencyBtn) {
            currencyBtn.textContent = `${this.supportedCurrencies[newCurrency].symbol} ${newCurrency}`;
        }
        
        // Update all prices on the page
        this.updateAllPrices();
        
        // Show notification
        this.showCurrencyNotification(newCurrency);
    }

    convertPrice(amount, fromCurrency = 'USD', toCurrency = null) {
        if (!toCurrency) toCurrency = this.currentCurrency;
        
        // Convert to USD first if needed
        const usdAmount = fromCurrency === 'USD' ? amount : amount / this.rates[fromCurrency];
        
        // Then convert to target currency
        const convertedAmount = toCurrency === 'USD' ? usdAmount : usdAmount * this.rates[toCurrency];
        
        return convertedAmount;
    }

    formatPrice(amount, currency = null) {
        if (!currency) currency = this.currentCurrency;
        
        const currencyInfo = this.supportedCurrencies[currency];
        if (!currencyInfo) return `$${amount.toFixed(2)}`;
        
        // Format based on currency
        let formattedAmount;
        if (currency === 'JPY' || currency === 'KES') {
            formattedAmount = Math.round(amount).toLocaleString();
        } else {
            formattedAmount = amount.toFixed(2);
        }
        
        return `${currencyInfo.symbol}${formattedAmount}`;
    }

    updateAllPrices() {
        // Update all elements with price data
        const priceElements = document.querySelectorAll('[data-price]');
        priceElements.forEach(element => {
            const originalPrice = parseFloat(element.dataset.price);
            const convertedPrice = this.convertPrice(originalPrice);
            element.textContent = this.formatPrice(convertedPrice);
        });

        // Update cart if it exists
        if (typeof updateCartDisplay === 'function') {
            updateCartDisplay();
        }
    }

    showCurrencyNotification(currency) {
        const notification = document.createElement('div');
        notification.className = 'currency-notification';
        notification.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: linear-gradient(135deg, #28a745, #20c997);
                color: white;
                padding: 1rem 1.5rem;
                border-radius: 10px;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                z-index: 1000;
                animation: slideInRight 0.3s ease;
            ">
                <strong>Currency Updated!</strong><br>
                Now showing prices in ${this.supportedCurrencies[currency].name} (${this.supportedCurrencies[currency].symbol})
            </div>
        `;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);

        // Add slide animations
        if (!document.querySelector('#slideAnimations')) {
            const slideStyles = document.createElement('style');
            slideStyles.id = 'slideAnimations';
            slideStyles.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(slideStyles);
        }
    }

    // Get current exchange rate for a currency
    getExchangeRate(currency) {
        return this.rates[currency] || 1;
    }

    // Get list of supported currencies
    getSupportedCurrencies() {
        return this.supportedCurrencies;
    }

    // Initialize for specific page types
    initializeForCart() {
        // Special cart initialization if needed
        this.updateCartPrices();
    }

    updateCartPrices() {
        // Update cart-specific elements
        const cartElements = document.querySelectorAll('.cart-item-price, .cart-total, #totalAmount, #subtotalAmount');
        cartElements.forEach(element => {
            if (element.dataset.price) {
                const originalPrice = parseFloat(element.dataset.price);
                const convertedPrice = this.convertPrice(originalPrice);
                element.textContent = this.formatPrice(convertedPrice);
            }
        });
    }
}

// Global instance
let currencyConverter;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    currencyConverter = new CurrencyConverter();
});

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.CurrencyConverter = CurrencyConverter;
    window.currencyConverter = currencyConverter;
}