// Policies Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initializePoliciesPage();
    initializeSmoothScrolling();
    initializeActiveNavigation();
});

function initializePoliciesPage() {
    console.log('Policies page loaded');
    
    // Animate sections on scroll
    const sections = document.querySelectorAll('.policy-section');
    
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
    
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'all 0.6s ease';
        observer.observe(section);
    });
}

function initializeSmoothScrolling() {
    // Enhanced smooth scrolling for policy navigation
    document.querySelectorAll('.policy-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const headerHeight = 150; // Account for sticky nav
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerHeight;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
                
                // Add active state
                document.querySelectorAll('.policy-link').forEach(l => l.classList.remove('active'));
                this.classList.add('active');
            }
        });
    });
}

function initializeActiveNavigation() {
    // Highlight active section in navigation
    const sections = document.querySelectorAll('.policy-section');
    const navLinks = document.querySelectorAll('.policy-link');
    
    const observerOptions = {
        threshold: 0.3,
        rootMargin: '-150px 0px -50% 0px'
    };
    
    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = '#' + entry.target.id;
                
                // Remove active class from all nav links
                navLinks.forEach(link => link.classList.remove('active'));
                
                // Add active class to corresponding nav link
                const activeLink = document.querySelector(`a[href="${sectionId}"]`);
                if (activeLink) {
                    activeLink.classList.add('active');
                }
            }
        });
    }, observerOptions);
    
    sections.forEach(section => {
        if (section.id) {
            navObserver.observe(section);
        }
    });
}

// Add CSS for active state
const style = document.createElement('style');
style.textContent = `
    .policy-link.active {
        color: #000 !important;
        border-color: #000 !important;
        background: #f9f9f9;
    }
`;
document.head.appendChild(style);

// Print functionality
function printPolicies() {
    window.print();
}

// Add print styles
const printStyle = document.createElement('style');
printStyle.textContent = `
    @media print {
        .main-header,
        .main-footer,
        .policies-nav {
            display: none !important;
        }
        
        .policies-main {
            padding-top: 0 !important;
        }
        
        .policy-section {
            page-break-inside: avoid;
            margin-bottom: 50px;
        }
        
        .policy-section h2 {
            page-break-after: avoid;
        }
        
        body {
            font-size: 12pt !important;
            line-height: 1.5 !important;
        }
    }
`;
document.head.appendChild(printStyle);

// Back to top functionality
function addBackToTopButton() {
    const backToTop = document.createElement('button');
    backToTop.innerHTML = '↑';
    backToTop.className = 'back-to-top';
    backToTop.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        background: #000;
        color: #fff;
        border: none;
        border-radius: 50%;
        font-size: 20px;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        z-index: 1000;
    `;
    
    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    
    document.body.appendChild(backToTop);
    
    // Show/hide back to top button
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            backToTop.style.opacity = '1';
            backToTop.style.visibility = 'visible';
        } else {
            backToTop.style.opacity = '0';
            backToTop.style.visibility = 'hidden';
        }
    });
}

// Initialize back to top button
addBackToTopButton();

// Search within policies functionality
function addPolicySearch() {
    const searchContainer = document.createElement('div');
    searchContainer.className = 'policy-search';
    searchContainer.style.cssText = `
        position: fixed;
        top: 200px;
        left: 30px;
        width: 250px;
        background: #fff;
        border: 1px solid #e5e5e5;
        padding: 15px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        z-index: 100;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
    `;
    
    searchContainer.innerHTML = `
        <input type="text" placeholder="Search policies..." style="
            width: 100%;
            padding: 8px;
            border: 1px solid #ccc;
            font-family: 'Helvetica Neue', Arial, sans-serif;
            font-size: 14px;
        ">
        <div class="search-results" style="margin-top: 10px; max-height: 200px; overflow-y: auto;"></div>
    `;
    
    document.body.appendChild(searchContainer);
    
    // Toggle search with keyboard shortcut (Ctrl+F or Cmd+F)
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            const isVisible = searchContainer.style.visibility === 'visible';
            searchContainer.style.opacity = isVisible ? '0' : '1';
            searchContainer.style.visibility = isVisible ? 'hidden' : 'visible';
            if (!isVisible) {
                searchContainer.querySelector('input').focus();
            }
        }
        
        if (e.key === 'Escape') {
            searchContainer.style.opacity = '0';
            searchContainer.style.visibility = 'hidden';
        }
    });
}

// Initialize policy search (optional feature)
// addPolicySearch();