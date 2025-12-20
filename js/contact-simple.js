// Contact Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initializeContactPage();
    initializeContactForm();
    initializeBudgetField();
});

function initializeContactPage() {
    console.log('Contact page loaded');
    
    // Animate sections on scroll
    const sections = document.querySelectorAll('.contact-header, .contact-content, .faq-section');
    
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

function initializeBudgetField() {
    const subjectSelect = document.getElementById('subject');
    const budgetGroup = document.getElementById('budgetGroup');
    
    if (subjectSelect && budgetGroup) {
        subjectSelect.addEventListener('change', function() {
            if (this.value === 'commission') {
                budgetGroup.style.display = 'block';
            } else {
                budgetGroup.style.display = 'none';
            }
        });
    }
}

function initializeContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(form);
        const data = {
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            subject: formData.get('subject'),
            budget: formData.get('budget'),
            message: formData.get('message'),
            newsletter: formData.get('newsletter')
        };
        
        // Validate form
        if (!validateContactForm(data)) {
            return;
        }
        
        // Show loading state
        const submitBtn = form.querySelector('.submit-btn');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoading = submitBtn.querySelector('.btn-loading');
        
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline';
        submitBtn.disabled = true;
        
        // Simulate form submission (replace with actual API call)
        setTimeout(() => {
            handleFormSuccess(data);
            form.reset();
            
            // Reset button state
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
            submitBtn.disabled = false;
            
            // Hide budget field if shown
            const budgetGroup = document.getElementById('budgetGroup');
            if (budgetGroup) {
                budgetGroup.style.display = 'none';
            }
        }, 2500);
    });
}

function validateContactForm(data) {
    const errors = [];
    
    if (!data.firstName || data.firstName.length < 2) {
        errors.push('First name must be at least 2 characters long');
    }
    
    if (!data.lastName || data.lastName.length < 2) {
        errors.push('Last name must be at least 2 characters long');
    }
    
    if (!data.email || !isValidEmail(data.email)) {
        errors.push('Please enter a valid email address');
    }
    
    if (data.phone && !isValidPhone(data.phone)) {
        errors.push('Please enter a valid phone number');
    }
    
    if (!data.subject) {
        errors.push('Please select a subject');
    }
    
    if (!data.message || data.message.length < 20) {
        errors.push('Message must be at least 20 characters long');
    }
    
    if (errors.length > 0) {
        showFormErrors(errors);
        return false;
    }
    
    return true;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    // Basic phone validation - accepts various formats
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    const cleanPhone = phone.replace(/[\s\-\(\)\.]/g, '');
    return phoneRegex.test(cleanPhone) && cleanPhone.length >= 10;
}

function showFormErrors(errors) {
    // Remove existing error messages
    const existingErrors = document.querySelectorAll('.form-error');
    existingErrors.forEach(error => error.remove());
    
    // Create error container
    const errorContainer = document.createElement('div');
    errorContainer.className = 'form-message form-error';
    
    if (errors.length === 1) {
        errorContainer.textContent = errors[0];
    } else {
        const errorList = document.createElement('ul');
        errorList.style.margin = '0';
        errorList.style.paddingLeft = '20px';
        
        errors.forEach(error => {
            const errorItem = document.createElement('li');
            errorItem.textContent = error;
            errorList.appendChild(errorItem);
        });
        
        errorContainer.appendChild(errorList);
    }
    
    // Insert before form
    const form = document.getElementById('contactForm');
    form.parentNode.insertBefore(errorContainer, form);
    
    // Scroll to error
    errorContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function handleFormSuccess(data) {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.form-error, .form-success');
    existingMessages.forEach(msg => msg.remove());
    
    // Create success message
    const successContainer = document.createElement('div');
    successContainer.className = 'form-message form-success';
    
    let message = `Thank you, ${data.firstName}! Your message has been sent successfully.`;
    
    if (data.subject === 'commission') {
        message += ' I\'ll review your commission request and get back to you within 24-48 hours to discuss your project.';
    } else {
        message += ' I\'ll get back to you within 24-48 hours.';
    }
    
    if (data.newsletter) {
        message += ' You\'ve also been subscribed to my newsletter for the latest art updates.';
    }
    
    successContainer.textContent = message;
    
    // Insert before form
    const form = document.getElementById('contactForm');
    form.parentNode.insertBefore(successContainer, form);
    
    // Remove message after 8 seconds
    setTimeout(() => {
        if (successContainer.parentNode) {
            successContainer.remove();
        }
    }, 8000);
    
    // Scroll to success message
    successContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Track form submission (if analytics is available)
    if (typeof gtag !== 'undefined') {
        gtag('event', 'form_submit', {
            'event_category': 'Contact',
            'event_label': data.subject,
            'value': 1
        });
    }
}

// Auto-resize textarea
document.addEventListener('input', function(e) {
    if (e.target.tagName === 'TEXTAREA') {
        e.target.style.height = 'auto';
        e.target.style.height = (e.target.scrollHeight) + 'px';
    }
});

// Enhanced form experience
document.addEventListener('focus', function(e) {
    if (e.target.matches('input, select, textarea')) {
        e.target.parentNode.classList.add('focused');
    }
}, true);

document.addEventListener('blur', function(e) {
    if (e.target.matches('input, select, textarea')) {
        e.target.parentNode.classList.remove('focused');
        if (e.target.value) {
            e.target.parentNode.classList.add('filled');
        } else {
            e.target.parentNode.classList.remove('filled');
        }
    }
}, true);

// FAQ interaction
document.querySelectorAll('.faq-item').forEach(item => {
    item.addEventListener('click', function() {
        // Add simple click interaction (could expand to accordion)
        this.style.backgroundColor = '#f9f9f9';
        setTimeout(() => {
            this.style.backgroundColor = '';
        }, 200);
    });
});