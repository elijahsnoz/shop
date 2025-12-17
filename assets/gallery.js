// Gallery and Image Modal Functionality for SNOZ Studio & Blog

// Gallery Slider Functionality
class ImageSlider {
    constructor(sliderId, options = {}) {
        this.slider = document.getElementById(sliderId);
        if (!this.slider) return;
        
        this.slides = this.slider.querySelectorAll('.gallery-slide');
        this.currentSlide = 0;
        this.autoPlay = options.autoPlay || false;
        this.autoPlayInterval = options.autoPlayInterval || 5000;
        this.autoPlayTimer = null;
        
        this.init();
    }
    
    init() {
        this.createIndicators();
        this.bindEvents();
        this.updateSlider();
        
        if (this.autoPlay) {
            this.startAutoPlay();
        }
    }
    
    createIndicators() {
        const indicatorsContainer = document.getElementById('indicators');
        if (!indicatorsContainer) return;
        
        indicatorsContainer.innerHTML = '';
        
        this.slides.forEach((_, index) => {
            const indicator = document.createElement('button');
            indicator.className = 'gallery-indicator';
            indicator.setAttribute('data-slide', index);
            
            if (index === 0) {
                indicator.classList.add('active');
            }
            
            indicator.addEventListener('click', () => {
                this.goToSlide(index);
            });
            
            indicatorsContainer.appendChild(indicator);
        });
    }
    
    bindEvents() {
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.prevSlide());
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextSlide());
        }
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') this.prevSlide();
            if (e.key === 'ArrowRight') this.nextSlide();
        });
        
        // Touch/swipe support
        let startX = 0;
        let endX = 0;
        
        this.slider.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        });
        
        this.slider.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            this.handleSwipe(startX, endX);
        });
        
        // Pause autoplay on hover
        this.slider.addEventListener('mouseenter', () => {
            this.pauseAutoPlay();
        });
        
        this.slider.addEventListener('mouseleave', () => {
            if (this.autoPlay) {
                this.startAutoPlay();
            }
        });
    }
    
    handleSwipe(startX, endX) {
        const threshold = 50;
        const diff = startX - endX;
        
        if (Math.abs(diff) > threshold) {
            if (diff > 0) {
                this.nextSlide();
            } else {
                this.prevSlide();
            }
        }
    }
    
    updateSlider() {
        const translateX = -this.currentSlide * 100;
        this.slider.style.transform = `translateX(${translateX}%)`;
        
        // Update indicators
        const indicators = document.querySelectorAll('.gallery-indicator');
        indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === this.currentSlide);
        });
        
        // Update button states
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        if (prevBtn) {
            prevBtn.disabled = this.currentSlide === 0;
        }
        
        if (nextBtn) {
            nextBtn.disabled = this.currentSlide === this.slides.length - 1;
        }
    }
    
    goToSlide(slideIndex) {
        if (slideIndex >= 0 && slideIndex < this.slides.length) {
            this.currentSlide = slideIndex;
            this.updateSlider();
            this.restartAutoPlay();
        }
    }
    
    nextSlide() {
        if (this.currentSlide < this.slides.length - 1) {
            this.currentSlide++;
        } else {
            this.currentSlide = 0; // Loop back to first slide
        }
        this.updateSlider();
        this.restartAutoPlay();
    }
    
    prevSlide() {
        if (this.currentSlide > 0) {
            this.currentSlide--;
        } else {
            this.currentSlide = this.slides.length - 1; // Loop to last slide
        }
        this.updateSlider();
        this.restartAutoPlay();
    }
    
    startAutoPlay() {
        if (!this.autoPlay) return;
        
        this.autoPlayTimer = setInterval(() => {
            this.nextSlide();
        }, this.autoPlayInterval);
    }
    
    pauseAutoPlay() {
        if (this.autoPlayTimer) {
            clearInterval(this.autoPlayTimer);
            this.autoPlayTimer = null;
        }
    }
    
    restartAutoPlay() {
        if (!this.autoPlay) return;
        
        this.pauseAutoPlay();
        this.startAutoPlay();
    }
}

// Image Modal/Lightbox Functionality
class ImageModal {
    constructor() {
        this.modal = document.getElementById('imageModal');
        this.modalImage = document.getElementById('modalImage');
        this.modalCaption = document.getElementById('modalCaption');
        this.modalClose = document.querySelector('.modal-close');
        this.currentImageIndex = 0;
        this.images = [];
        
        this.init();
    }
    
    init() {
        if (!this.modal) return;
        
        this.bindEvents();
        this.collectImages();
    }
    
    collectImages() {
        const imageItems = document.querySelectorAll('.image-item');
        this.images = Array.from(imageItems).map(item => ({
            src: item.dataset.image,
            caption: this.extractCaption(item)
        }));
    }
    
    extractCaption(item) {
        const overlay = item.querySelector('.overlay');
        if (overlay) {
            const title = overlay.querySelector('h3')?.textContent || '';
            const description = overlay.querySelector('p')?.textContent || '';
            return `<strong>${title}</strong><br>${description}`;
        }
        return item.querySelector('img')?.alt || '';
    }
    
    bindEvents() {
        // Close modal events
        if (this.modalClose) {
            this.modalClose.addEventListener('click', () => this.closeModal());
        }
        
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.closeModal();
            }
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
            if (this.modal.classList.contains('active')) {
                if (e.key === 'ArrowLeft') this.prevImage();
                if (e.key === 'ArrowRight') this.nextImage();
            }
        });
        
        // Open modal for image items
        document.addEventListener('click', (e) => {
            const imageItem = e.target.closest('.image-item');
            if (imageItem && imageItem.dataset.image) {
                e.preventDefault();
                const index = Array.from(document.querySelectorAll('.image-item'))
                    .indexOf(imageItem);
                this.openModal(index);
            }
        });
    }
    
    openModal(imageIndex = 0) {
        if (this.images.length === 0) return;
        
        this.currentImageIndex = imageIndex;
        this.updateModalContent();
        this.modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    closeModal() {
        this.modal.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    updateModalContent() {
        const image = this.images[this.currentImageIndex];
        if (image) {
            this.modalImage.src = image.src;
            this.modalImage.alt = 'Gallery image';
            this.modalCaption.innerHTML = image.caption;
        }
    }
    
    nextImage() {
        if (this.currentImageIndex < this.images.length - 1) {
            this.currentImageIndex++;
        } else {
            this.currentImageIndex = 0;
        }
        this.updateModalContent();
    }
    
    prevImage() {
        if (this.currentImageIndex > 0) {
            this.currentImageIndex--;
        } else {
            this.currentImageIndex = this.images.length - 1;
        }
        this.updateModalContent();
    }
}

// Lazy Loading for Images
class LazyImageLoader {
    constructor() {
        this.images = document.querySelectorAll('img[data-src]');
        this.imageObserver = null;
        this.init();
    }
    
    init() {
        if ('IntersectionObserver' in window) {
            this.imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.loadImage(entry.target);
                        this.imageObserver.unobserve(entry.target);
                    }
                });
            });
            
            this.images.forEach(img => this.imageObserver.observe(img));
        } else {
            // Fallback for older browsers
            this.images.forEach(img => this.loadImage(img));
        }
    }
    
    loadImage(img) {
        img.src = img.dataset.src;
        img.classList.add('loaded');
        img.removeAttribute('data-src');
    }
}

// Smooth Scrolling for Anchor Links
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize image slider with autoplay
    new ImageSlider('studioSlider', {
        autoPlay: true,
        autoPlayInterval: 6000
    });
    
    // Initialize image modal/lightbox
    new ImageModal();
    
    // Initialize lazy loading
    new LazyImageLoader();
    
    // Initialize Instagram-style galleries
    initInstagramGalleries();
    
    // Initialize Facebook-style galleries (for backward compatibility)
    initFacebookGalleries();
    
    // Initialize smooth scrolling
    initSmoothScrolling();
    
    // Add loading animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.image-item, .blog-post, .gallery-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Instagram-style Gallery Handler
function initInstagramGalleries() {
    const instagramGalleries = document.querySelectorAll('.instagram-gallery');
    const modal = document.querySelector('.modal') || createImageModal();
    
    instagramGalleries.forEach(gallery => {
        const posts = gallery.querySelectorAll('.insta-post');
        
        posts.forEach((post, index) => {
            post.addEventListener('click', () => {
                const img = post.querySelector('.insta-image img');
                const caption = post.querySelector('.insta-caption');
                const title = caption?.querySelector('h3')?.textContent || '';
                const description = caption?.querySelector('p')?.textContent || '';
                
                showImageModal(img.src, title, description);
            });
            
            // Enhanced Instagram-style hover effects
            const overlay = post.querySelector('.insta-overlay');
            const image = post.querySelector('.insta-image img');
            
            post.addEventListener('mouseenter', () => {
                post.style.transform = 'translateY(-8px) scale(1.02)';
                post.style.boxShadow = '0 20px 50px rgba(0, 0, 0, 0.2)';
                if (overlay) overlay.style.opacity = '1';
                if (image) image.style.transform = 'scale(1.05)';
            });
            
            post.addEventListener('mouseleave', () => {
                post.style.transform = 'translateY(0) scale(1)';
                post.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
                if (overlay) overlay.style.opacity = '0';
                if (image) image.style.transform = 'scale(1)';
            });
            
            // Add loading animation for likes
            const likesElement = post.querySelector('.insta-likes');
            if (likesElement) {
                likesElement.addEventListener('click', (e) => {
                    e.stopPropagation();
                    animateLike(likesElement);
                });
            }
        });
    });
}

// Animate like button
function animateLike(element) {
    const currentLikes = parseInt(element.textContent.match(/\d+/)[0]);
    const newLikes = currentLikes + 1;
    element.textContent = `${newLikes} likes`;
    
    // Add animation class
    element.style.transform = 'scale(1.2)';
    element.style.color = '#e91e63';
    
    setTimeout(() => {
        element.style.transform = 'scale(1)';
        element.style.color = '';
    }, 200);
}

// Facebook-style Gallery Handler (for backward compatibility)
function initFacebookGalleries() {
    const facebookGalleries = document.querySelectorAll('.facebook-gallery');
    const modal = document.querySelector('.modal') || createImageModal();
    
    facebookGalleries.forEach(gallery => {
        const items = gallery.querySelectorAll('.gallery-item');
        
        items.forEach((item, index) => {
            item.addEventListener('click', () => {
                const img = item.querySelector('img');
                const caption = item.querySelector('.gallery-caption');
                const title = caption?.querySelector('h3')?.textContent || '';
                const description = caption?.querySelector('p')?.textContent || '';
                
                showImageModal(img.src, title, description);
            });
            
            // Enhanced hover effects
            item.addEventListener('mouseenter', () => {
                item.style.transform = 'scale(1.02)';
                item.style.zIndex = '10';
            });
            
            item.addEventListener('mouseleave', () => {
                item.style.transform = 'scale(1)';
                item.style.zIndex = '1';
            });
        });
    });
}

// Helper function to show image modal
function showImageModal(imageSrc, title, description) {
    const modal = document.querySelector('.modal') || createImageModal();
    const modalImg = modal.querySelector('.modal-image');
    const modalTitle = modal.querySelector('.modal-title');
    const modalDesc = modal.querySelector('.modal-description');
    
    if (modalImg) modalImg.src = imageSrc;
    if (modalTitle) modalTitle.textContent = title;
    if (modalDesc) modalDesc.textContent = description;
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Helper function to create modal if not exists
function createImageModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <button class="modal-close" aria-label="Close modal">&times;</button>
            <img class="modal-image" src="" alt="">
            <div class="modal-caption">
                <h3 class="modal-title"></h3>
                <p class="modal-description"></p>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    
    // Add close functionality
    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    return modal;
}

// Initialize Instagram galleries
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Instagram-style galleries
    initInstagramGalleries();
});

// Export for use in other scripts
window.SNOZ = window.SNOZ || {};
window.SNOZ.ImageSlider = ImageSlider;
window.SNOZ.ImageModal = ImageModal;