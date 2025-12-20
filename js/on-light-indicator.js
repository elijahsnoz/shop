/**
 * ON Light Indicator - Subtle version for navigation
 * Shows the "ON" inspiration in the header across all pages
 */

class OnLightIndicator {
    constructor() {
        this.init();
    }

    init() {
        this.addOnIndicator();
        this.bindEvents();
    }

    addOnIndicator() {
        // Add to all headers that don't already have the indicator
        const headers = document.querySelectorAll('header');
        headers.forEach(header => {
            if (header.querySelector('.on-light-indicator')) return;
            
            const nav = header.querySelector('nav');
            if (!nav) return;
            
            const logo = nav.querySelector('.logo');
            if (!logo) return;
            
            // Create ON indicator
            const onIndicator = document.createElement('div');
            onIndicator.className = 'on-light-indicator';
            onIndicator.innerHTML = `
                <div class="on-indicator-wrapper">
                    <span class="on-indicator-text">ON</span>
                    <div class="on-indicator-pulse"></div>
                </div>
            `;
            
            // Insert after logo
            logo.insertAdjacentElement('afterend', onIndicator);
        });
        
        this.addOnIndicatorStyles();
    }

    addOnIndicatorStyles() {
        if (document.getElementById('on-indicator-styles')) {
            return;
        }

        const style = document.createElement('style');
        style.id = 'on-indicator-styles';
        style.textContent = `
            @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700&display=swap');

            .on-light-indicator {
                display: flex;
                align-items: center;
                margin-left: 1rem;
                position: relative;
            }

            .on-indicator-wrapper {
                position: relative;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 50px;
                height: 30px;
                background: rgba(0, 255, 255, 0.1);
                border: 1px solid rgba(0, 255, 255, 0.3);
                border-radius: 15px;
                overflow: hidden;
            }

            .on-indicator-text {
                font-family: 'Orbitron', monospace;
                font-size: 0.8rem;
                font-weight: 700;
                color: #00ffff;
                text-shadow: 0 0 5px #00ffff;
                z-index: 2;
                position: relative;
                animation: onTextGlow 2s ease-in-out infinite alternate;
            }

            .on-indicator-pulse {
                position: absolute;
                top: 0;
                left: -100%;
                width: 100%;
                height: 100%;
                background: linear-gradient(90deg, transparent, rgba(0, 255, 255, 0.3), transparent);
                animation: onPulse 3s ease-in-out infinite;
            }

            @keyframes onTextGlow {
                0% {
                    text-shadow: 0 0 5px #00ffff, 0 0 10px #00ffff;
                    color: #00ffff;
                }
                100% {
                    text-shadow: 0 0 10px #00ffff, 0 0 15px #00ffff, 0 0 20px #00ffff;
                    color: #66ffff;
                }
            }

            @keyframes onPulse {
                0% {
                    left: -100%;
                    opacity: 0;
                }
                50% {
                    opacity: 1;
                }
                100% {
                    left: 100%;
                    opacity: 0;
                }
            }

            .on-indicator-wrapper:hover {
                background: rgba(0, 255, 255, 0.2);
                border-color: rgba(0, 255, 255, 0.5);
                transform: scale(1.05);
                transition: all 0.3s ease;
            }

            .on-indicator-wrapper:hover .on-indicator-text {
                animation-duration: 0.5s;
            }

            .on-indicator-wrapper:hover .on-indicator-pulse {
                animation-duration: 1s;
            }

            /* Mobile responsiveness */
            @media (max-width: 768px) {
                .on-light-indicator {
                    margin-left: 0.5rem;
                }
                
                .on-indicator-wrapper {
                    width: 40px;
                    height: 25px;
                }
                
                .on-indicator-text {
                    font-size: 0.7rem;
                }
            }

            @media (max-width: 480px) {
                .on-indicator-wrapper {
                    width: 35px;
                    height: 20px;
                }
                
                .on-indicator-text {
                    font-size: 0.6rem;
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    bindEvents() {
        // Add click interaction to ON indicator
        document.addEventListener('click', (e) => {
            if (e.target.closest('.on-light-indicator')) {
                this.triggerOnEffect();
            }
        });
    }

    triggerOnEffect() {
        // Create a brief light flash effect
        const indicators = document.querySelectorAll('.on-indicator-wrapper');
        indicators.forEach(indicator => {
            indicator.style.animation = 'none';
            indicator.style.background = 'rgba(0, 255, 255, 0.8)';
            indicator.style.boxShadow = '0 0 20px #00ffff';
            indicator.style.transform = 'scale(1.2)';
            
            setTimeout(() => {
                indicator.style.animation = '';
                indicator.style.background = '';
                indicator.style.boxShadow = '';
                indicator.style.transform = '';
            }, 300);
        });
    }
}

// Initialize when DOM is ready, but only for pages other than index
document.addEventListener('DOMContentLoaded', () => {
    const isIndexPage = window.location.pathname === '/' || 
                       window.location.pathname.includes('index.html') ||
                       window.location.pathname === '';
    
    // Only add indicator to non-index pages (index has the full animation)
    if (!isIndexPage) {
        setTimeout(() => {
            window.onLightIndicator = new OnLightIndicator();
        }, 100);
    }
});

// Export for manual control
window.OnLightIndicator = OnLightIndicator;