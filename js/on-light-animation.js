/**
 * ON Light Animation - Core Inspiration for SNOZ Art Shop
 * Dynamic lighting effect that builds and illuminates the "ON" text
 */

class OnLightAnimation {
    constructor() {
        this.isAnimating = false;
        this.animationComplete = false;
        this.particles = [];
        this.canvas = null;
        this.ctx = null;
        this.animationId = null;
        
        this.init();
    }

    init() {
        this.createOnLightInterface();
        this.setupCanvas();
        this.bindEvents();
        this.startAnimation();
    }

    createOnLightInterface() {
        // Check if interface already exists
        if (document.getElementById('on-light-container')) {
            return;
        }

        const onLightContainer = document.createElement('div');
        onLightContainer.id = 'on-light-container';
        onLightContainer.className = 'on-light-container';
        onLightContainer.innerHTML = `
            <div class="on-light-backdrop"></div>
            <div class="on-light-content">
                <canvas id="on-light-canvas" class="on-light-canvas"></canvas>
                <div class="on-text-container">
                    <div class="on-text-wrapper">
                        <span class="on-letter on-letter-o" data-letter="O">O</span>
                        <span class="on-letter on-letter-n" data-letter="N">N</span>
                    </div>
                    <div class="on-subtitle">LIGHT • INSPIRATION • ART</div>
                </div>
                <div class="on-progress-bar">
                    <div class="on-progress-fill"></div>
                </div>
            </div>
        `;

        // Add CSS for the animation
        this.addOnLightStyles();
        
        // Insert at the very beginning of body
        document.body.insertBefore(onLightContainer, document.body.firstChild);
    }

    addOnLightStyles() {
        if (document.getElementById('on-light-styles')) {
            return;
        }

        const style = document.createElement('style');
        style.id = 'on-light-styles';
        style.textContent = `
            @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');

            .on-light-container {
                position: fixed;
                top: 0;
                left: 0;
                width: 100vw;
                height: 100vh;
                z-index: 999999;
                display: flex;
                align-items: center;
                justify-content: center;
                overflow: hidden;
                background: radial-gradient(circle at center, #0a0a0a 0%, #000000 100%);
            }

            .on-light-backdrop {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: linear-gradient(45deg, #000011, #001122, #000011);
                animation: backdropPulse 4s ease-in-out infinite alternate;
            }

            .on-light-content {
                position: relative;
                z-index: 2;
                text-align: center;
                width: 100%;
                height: 100%;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
            }

            .on-light-canvas {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 1;
                pointer-events: none;
            }

            .on-text-container {
                position: relative;
                z-index: 3;
                margin-bottom: 3rem;
            }

            .on-text-wrapper {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 0.5rem;
                margin-bottom: 1rem;
            }

            .on-letter {
                font-family: 'Orbitron', monospace;
                font-size: 8rem;
                font-weight: 900;
                color: transparent;
                text-stroke: 2px #333;
                -webkit-text-stroke: 2px #333;
                position: relative;
                display: inline-block;
                transform: scale(0);
                opacity: 0;
                filter: blur(20px);
                transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
            }

            .on-letter.building {
                transform: scale(1);
                opacity: 1;
                filter: blur(0px);
                animation: letterBuild 2s ease-out forwards;
            }

            .on-letter.illuminated {
                color: #00ffff;
                text-shadow: 
                    0 0 10px #00ffff,
                    0 0 20px #00ffff,
                    0 0 30px #00ffff,
                    0 0 40px #00ffff,
                    0 0 50px #00ffff;
                -webkit-text-stroke: 2px #00aaaa;
                animation: letterGlow 3s ease-in-out infinite alternate;
            }

            .on-letter-o {
                animation-delay: 0s;
            }

            .on-letter-n {
                animation-delay: 0.5s;
            }

            .on-subtitle {
                font-family: 'Orbitron', monospace;
                font-size: 1.2rem;
                font-weight: 400;
                color: #666;
                letter-spacing: 0.3em;
                opacity: 0;
                transform: translateY(20px);
                animation: subtitleFadeIn 1s ease-out 2s forwards;
            }

            .on-progress-bar {
                position: absolute;
                bottom: 5rem;
                left: 50%;
                transform: translateX(-50%);
                width: 300px;
                height: 4px;
                background: #333;
                border-radius: 2px;
                overflow: hidden;
                opacity: 0;
                animation: progressBarFadeIn 0.5s ease-out 1s forwards;
            }

            .on-progress-fill {
                height: 100%;
                background: linear-gradient(90deg, #00ffff, #0099ff, #00ffff);
                border-radius: 2px;
                width: 0%;
                animation: progressFill 3s ease-out 1.5s forwards;
                box-shadow: 0 0 10px #00ffff;
            }

            @keyframes backdropPulse {
                0% { background: linear-gradient(45deg, #000011, #001122, #000011); }
                100% { background: linear-gradient(45deg, #001122, #002244, #001122); }
            }

            @keyframes letterBuild {
                0% {
                    transform: scale(0) rotateY(180deg);
                    opacity: 0;
                    filter: blur(20px);
                }
                50% {
                    transform: scale(1.2) rotateY(90deg);
                    opacity: 0.7;
                    filter: blur(10px);
                }
                100% {
                    transform: scale(1) rotateY(0deg);
                    opacity: 1;
                    filter: blur(0px);
                }
            }

            @keyframes letterGlow {
                0% {
                    text-shadow: 
                        0 0 10px #00ffff,
                        0 0 20px #00ffff,
                        0 0 30px #00ffff;
                    filter: brightness(1);
                }
                100% {
                    text-shadow: 
                        0 0 20px #00ffff,
                        0 0 30px #00ffff,
                        0 0 40px #00ffff,
                        0 0 50px #00ffff,
                        0 0 60px #00ffff;
                    filter: brightness(1.3);
                }
            }

            @keyframes subtitleFadeIn {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                    filter: blur(5px);
                }
                to {
                    opacity: 0.8;
                    transform: translateY(0);
                    filter: blur(0px);
                }
            }

            @keyframes progressBarFadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }

            @keyframes progressFill {
                from { width: 0%; }
                to { width: 100%; }
            }

            .on-light-container.fade-out {
                animation: containerFadeOut 1s ease-out forwards;
            }

            @keyframes containerFadeOut {
                0% {
                    opacity: 1;
                    transform: scale(1);
                }
                100% {
                    opacity: 0;
                    transform: scale(1.1);
                }
            }

            /* Mobile Responsiveness */
            @media (max-width: 768px) {
                .on-letter {
                    font-size: 5rem;
                }
                
                .on-subtitle {
                    font-size: 1rem;
                }
                
                .on-progress-bar {
                    width: 250px;
                    bottom: 3rem;
                }
            }

            @media (max-width: 480px) {
                .on-letter {
                    font-size: 4rem;
                }
                
                .on-subtitle {
                    font-size: 0.9rem;
                    letter-spacing: 0.2em;
                }
                
                .on-progress-bar {
                    width: 200px;
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    setupCanvas() {
        this.canvas = document.getElementById('on-light-canvas');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        
        // Handle resize
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        if (!this.canvas || !this.ctx) return;
        
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticle() {
        return {
            x: Math.random() * this.canvas.width,
            y: Math.random() * this.canvas.height,
            size: Math.random() * 3 + 1,
            speedX: (Math.random() - 0.5) * 2,
            speedY: (Math.random() - 0.5) * 2,
            life: 1,
            decay: Math.random() * 0.02 + 0.01,
            color: `hsl(${180 + Math.random() * 60}, 100%, ${50 + Math.random() * 50}%)`
        };
    }

    updateParticles() {
        // Add new particles occasionally
        if (Math.random() < 0.3) {
            this.particles.push(this.createParticle());
        }

        // Update existing particles
        this.particles = this.particles.filter(particle => {
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            particle.life -= particle.decay;
            particle.size *= 0.99;
            
            return particle.life > 0 && particle.size > 0.1;
        });

        // Limit particle count
        if (this.particles.length > 100) {
            this.particles = this.particles.slice(-80);
        }
    }

    drawParticles() {
        if (!this.ctx) return;
        
        this.particles.forEach(particle => {
            this.ctx.save();
            this.ctx.globalAlpha = particle.life * 0.8;
            this.ctx.fillStyle = particle.color;
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = particle.color;
            
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.restore();
        });
    }

    drawLightRays() {
        if (!this.ctx) return;
        
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const time = Date.now() * 0.001;
        
        // Draw rotating light rays
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2 + time * 0.5;
            const length = Math.min(this.canvas.width, this.canvas.height) * 0.6;
            
            this.ctx.save();
            this.ctx.globalAlpha = 0.1 + Math.sin(time + i) * 0.05;
            this.ctx.strokeStyle = '#00ffff';
            this.ctx.lineWidth = 2;
            this.ctx.shadowBlur = 20;
            this.ctx.shadowColor = '#00ffff';
            
            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY);
            this.ctx.lineTo(
                centerX + Math.cos(angle) * length,
                centerY + Math.sin(angle) * length
            );
            this.ctx.stroke();
            
            this.ctx.restore();
        }
    }

    animateFrame() {
        if (!this.ctx || !this.canvas) return;
        
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw background effects
        this.drawLightRays();
        
        // Update and draw particles
        this.updateParticles();
        this.drawParticles();
        
        // Continue animation
        this.animationId = requestAnimationFrame(() => this.animateFrame());
    }

    startAnimation() {
        this.isAnimating = true;
        
        // Start canvas animation
        this.animateFrame();
        
        // Trigger letter animations
        setTimeout(() => {
            const letterO = document.querySelector('.on-letter-o');
            if (letterO) {
                letterO.classList.add('building');
                setTimeout(() => letterO.classList.add('illuminated'), 1000);
            }
        }, 500);
        
        setTimeout(() => {
            const letterN = document.querySelector('.on-letter-n');
            if (letterN) {
                letterN.classList.add('building');
                setTimeout(() => letterN.classList.add('illuminated'), 1000);
            }
        }, 1000);
        
        // Complete animation after 5 seconds
        setTimeout(() => {
            this.completeAnimation();
        }, 5000);
    }

    completeAnimation() {
        this.animationComplete = true;
        
        const container = document.getElementById('on-light-container');
        if (container) {
            container.classList.add('fade-out');
            
            setTimeout(() => {
                container.remove();
                this.cleanup();
                
                // Show main website content
                document.body.style.overflow = 'visible';
                
                // Trigger any callback if needed
                if (typeof window.onOnLightComplete === 'function') {
                    window.onOnLightComplete();
                }
                
                // Dispatch custom event
                window.dispatchEvent(new CustomEvent('onLightAnimationComplete'));
                
            }, 1000);
        }
    }

    cleanup() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        this.particles = [];
        this.isAnimating = false;
    }

    bindEvents() {
        // Allow skipping animation with click/tap
        const container = document.getElementById('on-light-container');
        if (container) {
            container.addEventListener('click', () => {
                if (!this.animationComplete) {
                    this.completeAnimation();
                }
            });
            
            container.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
                    if (!this.animationComplete) {
                        this.completeAnimation();
                    }
                }
            });
        }
        
        // Hide body overflow during animation
        document.body.style.overflow = 'hidden';
    }

    // Public method to force complete animation
    forceComplete() {
        if (!this.animationComplete) {
            this.completeAnimation();
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Only run on homepage or main pages
    const isMainPage = window.location.pathname === '/' || 
                      window.location.pathname.includes('index.html') ||
                      window.location.pathname === '';
    
    if (isMainPage) {
        window.onLightAnimation = new OnLightAnimation();
    }
});

// Export for manual control
window.OnLightAnimation = OnLightAnimation;