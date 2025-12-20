// SNOZ STORE - Simple Shop JavaScript

// Global variables
let cart = JSON.parse(localStorage.getItem('snozCart')) || [];
let wishlist = JSON.parse(localStorage.getItem('snozWishlist')) || [];

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    initializeSmoothScroll();
    initializeMobileMenu();
});

// Toggle search functionality
function toggleSearch() {
    const searchContainer = document.getElementById('searchContainer');
    const searchInput = document.getElementById('searchInput');
    
    if (searchContainer.classList.contains('active')) {
        searchContainer.classList.remove('active');
    } else {
        searchContainer.classList.add('active');
        searchInput.focus();
    }
}

// Mobile menu toggle
function toggleMobileMenu() {
    const nav = document.querySelector('.main-nav');
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    
    nav.classList.toggle('mobile-active');
    mobileBtn.classList.toggle('active');
}

// Initialize mobile menu behavior
function initializeMobileMenu() {
    // Close mobile menu when clicking on nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            document.querySelector('.main-nav').classList.remove('mobile-active');
            document.querySelector('.mobile-menu-btn').classList.remove('active');
        });
    });
}

// Add to cart functionality
function addToCart(productId) {
    const product = {
        id: productId,
        title: "Abstract Expression #5",
        price: 1800,
        image: "assets/images/studio & blogs/Art5.png",
        medium: "Acrylic on Canvas",
        size: "24\" x 36\" (61cm x 91cm)",
        quantity: 1
    };
    
    // Check if item already in cart
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        // Show notification that item is already in cart
        showNotification('This artwork is already in your cart', 'info');
    } else {
        cart.push(product);
        localStorage.setItem('snozCart', JSON.stringify(cart));
        updateCartCount();
        showNotification('Artwork added to cart successfully!', 'success');
        
        // Update button temporarily
        const btn = event.target;
        const originalText = btn.textContent;
        btn.textContent = 'Added to Cart';
        btn.style.background = '#00c851';
        btn.style.borderColor = '#00c851';
        
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = '#000';
            btn.style.borderColor = '#000';
        }, 2000);
    }
}

// Add to wishlist functionality
function addToWishlist(productId) {
    const product = {
        id: productId,
        title: "Abstract Expression #5",
        price: 1800,
        image: "assets/images/studio & blogs/Art5.png",
        medium: "Acrylic on Canvas",
        size: "24\" x 36\" (61cm x 91cm)"
    };
    
    // Check if item already in wishlist
    const existingItem = wishlist.find(item => item.id === productId);
    
    if (existingItem) {
        // Remove from wishlist
        wishlist = wishlist.filter(item => item.id !== productId);
        showNotification('Removed from wishlist', 'info');
        event.target.innerHTML = '♡ Wishlist';
    } else {
        // Add to wishlist
        wishlist.push(product);
        showNotification('Added to wishlist!', 'success');
        event.target.innerHTML = '♥ Wishlisted';
        event.target.style.background = '#ff6b35';
        event.target.style.borderColor = '#ff6b35';
    }
    
    localStorage.setItem('snozWishlist', JSON.stringify(wishlist));
}

// Update cart count in header
function updateCartCount() {
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = cart.length;
    }
}

// Show notification
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#00c851' : type === 'error' ? '#ff3547' : '#333'};
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        font-size: 14px;
        font-weight: 600;
        z-index: 10000;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Remove after delay
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Initialize smooth scrolling
function initializeSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const target = document.querySelector(this.getAttribute('href'));
            
            if (target) {
                e.preventDefault();
                const headerHeight = document.querySelector('.main-header').offsetHeight;
                const targetPosition = target.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Search functionality
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const query = this.value.toLowerCase().trim();
            
            if (query.length > 0) {
                // Simple search feedback
                console.log('Searching for:', query);
                
                // You can expand this to search through artwork titles, descriptions, etc.
                if (query.includes('abstract') || query.includes('expression') || query.includes('art')) {
                    showSearchResults(['Abstract Expression #5']);
                } else {
                    showSearchResults([]);
                }
            }
        });
        
        // Close search on Enter
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                toggleSearch();
            }
        });
    }
});

// Show search results (basic implementation)
function showSearchResults(results) {
    // This is a placeholder for search results display
    // You can expand this to show actual search results
    console.log('Search results:', results);
}

// Add active nav link functionality
document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Update active nav link based on scroll position
    window.addEventListener('scroll', function() {
        let current = '';
        const sections = document.querySelectorAll('section[id]');
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionHeight = section.clientHeight;
            
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
    });
});

// Enhanced mobile menu styles
const mobileMenuStyles = `
    @media (max-width: 768px) {
        .main-nav {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border-bottom: 1px solid #e0e0e0;
            transform: translateY(-100%);
            opacity: 0;
            visibility: hidden;
            transition: all 0.3s ease;
        }
        
        .main-nav.mobile-active {
            transform: translateY(0);
            opacity: 1;
            visibility: visible;
        }
        
        .nav-links {
            flex-direction: column;
            padding: 20px;
            gap: 0;
        }
        
        .nav-links li {
            width: 100%;
            border-bottom: 1px solid #f0f0f0;
        }
        
        .nav-link {
            display: block;
            padding: 15px 0;
            font-size: 16px;
        }
        
        .mobile-menu-btn.active span:nth-child(1) {
            transform: rotate(45deg) translate(5px, 5px);
        }
        
        .mobile-menu-btn.active span:nth-child(2) {
            opacity: 0;
        }
        
        .mobile-menu-btn.active span:nth-child(3) {
            transform: rotate(-45deg) translate(7px, -6px);
        }
    }
`;

// Add mobile menu styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = mobileMenuStyles;
document.head.appendChild(styleSheet);

// Export functions for external use
window.snozStore = {
    addToCart,
    addToWishlist,
    toggleSearch,
    toggleMobileMenu,
    cart,
    wishlist
};