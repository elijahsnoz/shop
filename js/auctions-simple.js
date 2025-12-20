// Auctions Simple - JavaScript for auctions functionality

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    startAuctionTimers();
    initializeAuctions();
});

// Update cart count
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('snozCart')) || [];
    const cartCountElement = document.getElementById('cartCount');
    if (cartCountElement) {
        cartCountElement.textContent = cart.length;
    }
}

// Initialize auctions data
function initializeAuctions() {
    // Initialize auction data (in real app, this would come from backend)
    if (!localStorage.getItem('auctionData')) {
        const initialAuctionData = {
            1: {
                currentBid: 2400,
                bidCount: 12,
                endTime: new Date().getTime() + (2 * 3600 + 45 * 60 + 30) * 1000, // 2h 45m 30s from now
                minNextBid: 2450,
                watchers: []
            },
            2: {
                startTime: new Date().getTime() + (2 * 24 * 3600 + 14 * 3600 + 30 * 60) * 1000, // 2d 14h 30m from now
                estimate: { low: 1800, high: 2500 },
                startingBid: 1200,
                reserve: 1800,
                notifications: []
            }
        };
        localStorage.setItem('auctionData', JSON.stringify(initialAuctionData));
    }
}

// Start auction timers
function startAuctionTimers() {
    // Timer for live auction
    const timer1 = setInterval(() => {
        updateAuctionTimer(1, timer1);
    }, 1000);
    
    // Timer for upcoming auction
    const timer2 = setInterval(() => {
        updateUpcomingTimer(2, timer2);
    }, 1000);
}

// Update auction timer
function updateAuctionTimer(auctionId, timerInterval) {
    const auctionData = JSON.parse(localStorage.getItem('auctionData'));
    const auction = auctionData[auctionId];
    
    if (!auction || !auction.endTime) return;
    
    const now = new Date().getTime();
    const timeLeft = auction.endTime - now;
    
    if (timeLeft <= 0) {
        clearInterval(timerInterval);
        endAuction(auctionId);
        return;
    }
    
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
    
    const hoursElement = document.getElementById(`hours-${auctionId}`);
    const minutesElement = document.getElementById(`minutes-${auctionId}`);
    const secondsElement = document.getElementById(`seconds-${auctionId}`);
    
    if (hoursElement) hoursElement.textContent = hours.toString().padStart(2, '0');
    if (minutesElement) minutesElement.textContent = minutes.toString().padStart(2, '0');
    if (secondsElement) secondsElement.textContent = seconds.toString().padStart(2, '0');
}

// Update upcoming auction timer
function updateUpcomingTimer(auctionId, timerInterval) {
    const auctionData = JSON.parse(localStorage.getItem('auctionData'));
    const auction = auctionData[auctionId];
    
    if (!auction || !auction.startTime) return;
    
    const now = new Date().getTime();
    const timeLeft = auction.startTime - now;
    
    if (timeLeft <= 0) {
        clearInterval(timerInterval);
        startAuction(auctionId);
        return;
    }
    
    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    
    const daysElement = document.getElementById(`days-${auctionId}`);
    const hoursElement = document.getElementById(`hours-${auctionId}`);
    const minutesElement = document.getElementById(`minutes-${auctionId}`);
    
    if (daysElement) daysElement.textContent = days.toString();
    if (hoursElement) hoursElement.textContent = hours.toString().padStart(2, '0');
    if (minutesElement) minutesElement.textContent = minutes.toString().padStart(2, '0');
}

// Place bid function
function placeBid(auctionId) {
    const bidInput = document.getElementById(`bid-input-${auctionId}`);
    const bidAmount = parseInt(bidInput.value);
    
    if (!bidAmount || bidAmount <= 0) {
        showNotification('Please enter a valid bid amount', 'error');
        return;
    }
    
    const auctionData = JSON.parse(localStorage.getItem('auctionData'));
    const auction = auctionData[auctionId];
    
    if (!auction) {
        showNotification('Auction not found', 'error');
        return;
    }
    
    if (bidAmount < auction.minNextBid) {
        showNotification(`Bid must be at least $${auction.minNextBid.toLocaleString()}`, 'error');
        return;
    }
    
    // Check if auction is still live
    const now = new Date().getTime();
    if (auction.endTime && now >= auction.endTime) {
        showNotification('This auction has ended', 'error');
        return;
    }
    
    // Update auction data
    auction.currentBid = bidAmount;
    auction.bidCount = (auction.bidCount || 0) + 1;
    auction.minNextBid = bidAmount + 50;
    
    // If bid is within last 5 minutes, extend auction by 5 minutes
    const timeLeft = auction.endTime - now;
    if (timeLeft < 5 * 60 * 1000) {
        auction.endTime = now + 5 * 60 * 1000;
        showNotification('Auction extended by 5 minutes due to late bid', 'info');
    }
    
    auctionData[auctionId] = auction;
    localStorage.setItem('auctionData', JSON.stringify(auctionData));
    
    // Update display
    updateAuctionDisplay(auctionId, auction);
    
    showNotification('Bid placed successfully!', 'success');
    bidInput.value = '';
}

// Update auction display
function updateAuctionDisplay(auctionId, auction) {
    const currentBidElement = document.getElementById(`current-bid-${auctionId}`);
    const bidCountElement = document.getElementById(`bid-count-${auctionId}`);
    const bidInput = document.getElementById(`bid-input-${auctionId}`);
    
    if (currentBidElement) {
        currentBidElement.textContent = `$${auction.currentBid.toLocaleString()}`;
    }
    
    if (bidCountElement) {
        bidCountElement.textContent = auction.bidCount;
    }
    
    if (bidInput) {
        bidInput.min = auction.minNextBid;
        bidInput.placeholder = `Min. $${auction.minNextBid.toLocaleString()}`;
    }
    
    // Update min bid note
    const minBidNote = bidInput?.parentElement?.parentElement?.querySelector('.min-bid-note');
    if (minBidNote) {
        minBidNote.textContent = `Minimum bid: $${auction.minNextBid.toLocaleString()}`;
    }
}

// Watch auction
function watchAuction(auctionId) {
    const auctionData = JSON.parse(localStorage.getItem('auctionData'));
    const auction = auctionData[auctionId];
    
    if (!auction.watchers) {
        auction.watchers = [];
    }
    
    const userId = 'user123'; // In real app, get from authentication
    
    if (auction.watchers.includes(userId)) {
        // Remove from watchers
        auction.watchers = auction.watchers.filter(w => w !== userId);
        showNotification('Removed from watchlist', 'info');
        event.target.textContent = 'Watch Auction';
    } else {
        // Add to watchers
        auction.watchers.push(userId);
        showNotification('Added to watchlist', 'success');
        event.target.textContent = 'Watching';
        event.target.style.background = '#00c851';
        event.target.style.borderColor = '#00c851';
        event.target.style.color = '#fff';
    }
    
    auctionData[auctionId] = auction;
    localStorage.setItem('auctionData', JSON.stringify(auctionData));
}

// Notify when auction starts
function notifyAuctionStart(auctionId) {
    const email = prompt('Enter your email to be notified when this auction starts:');
    
    if (email && validateEmail(email)) {
        const auctionData = JSON.parse(localStorage.getItem('auctionData'));
        const auction = auctionData[auctionId];
        
        if (!auction.notifications) {
            auction.notifications = [];
        }
        
        if (auction.notifications.some(n => n.email === email)) {
            showNotification('You are already subscribed for notifications', 'info');
            return;
        }
        
        auction.notifications.push({
            email: email,
            timestamp: new Date().toISOString()
        });
        
        auctionData[auctionId] = auction;
        localStorage.setItem('auctionData', JSON.stringify(auctionData));
        
        showNotification('You will be notified when this auction starts!', 'success');
        
        // Update button
        event.target.textContent = 'Notification Set';
        event.target.style.background = '#00c851';
        event.target.style.borderColor = '#00c851';
        event.target.style.color = '#fff';
    } else if (email) {
        showNotification('Please enter a valid email address', 'error');
    }
}

// End auction
function endAuction(auctionId) {
    showNotification('Auction has ended!', 'info');
    
    const timerElement = document.getElementById(`auction-timer-${auctionId}`);
    if (timerElement) {
        timerElement.innerHTML = '<span class="timer-label">Auction Ended</span>';
    }
    
    // Disable bidding
    const bidInput = document.getElementById(`bid-input-${auctionId}`);
    const bidButton = bidInput?.parentElement?.querySelector('.btn-place-bid');
    
    if (bidInput) bidInput.disabled = true;
    if (bidButton) {
        bidButton.disabled = true;
        bidButton.textContent = 'Auction Ended';
        bidButton.style.background = '#666';
        bidButton.style.borderColor = '#666';
    }
}

// Start auction (when countdown reaches zero)
function startAuction(auctionId) {
    showNotification('Auction is now live!', 'success');
    
    // Convert upcoming auction to live auction
    // In real app, this would trigger backend processes
    const auctionData = JSON.parse(localStorage.getItem('auctionData'));
    const auction = auctionData[auctionId];
    
    auction.endTime = new Date().getTime() + 24 * 3600 * 1000; // 24 hours from now
    auction.currentBid = auction.startingBid;
    auction.bidCount = 0;
    auction.minNextBid = auction.startingBid + 50;
    
    auctionData[auctionId] = auction;
    localStorage.setItem('auctionData', JSON.stringify(auctionData));
}

// Handle auction newsletter
function handleAuctionNewsletter(event) {
    event.preventDefault();
    
    const emailInput = event.target.querySelector('input[type="email"]');
    const email = emailInput.value.trim();
    
    if (!email) {
        showNotification('Please enter your email address', 'error');
        return;
    }
    
    if (!validateEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    // Store newsletter subscription
    let auctionNewsletters = JSON.parse(localStorage.getItem('auctionNewsletters')) || [];
    
    if (auctionNewsletters.includes(email)) {
        showNotification('You are already subscribed to auction alerts', 'info');
        return;
    }
    
    auctionNewsletters.push(email);
    localStorage.setItem('auctionNewsletters', JSON.stringify(auctionNewsletters));
    
    showNotification('Thank you for subscribing to auction alerts!', 'success');
    emailInput.value = '';
}

// Validate email
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Show notification function (reused from simple-shop.js)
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
    }, 4000);
}

// Search and mobile menu functions (imported from main simple-shop.js)
function toggleSearch() {
    const searchContainer = document.getElementById('searchContainer');
    const searchInput = document.getElementById('searchInput');
    
    if (searchContainer && searchContainer.classList.contains('active')) {
        searchContainer.classList.remove('active');
    } else if (searchContainer) {
        searchContainer.classList.add('active');
        if (searchInput) searchInput.focus();
    }
}

function toggleMobileMenu() {
    const nav = document.querySelector('.main-nav');
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    
    if (nav) nav.classList.toggle('mobile-active');
    if (mobileBtn) mobileBtn.classList.toggle('active');
}

// Export for global access
window.auctionsSimple = {
    placeBid,
    watchAuction,
    notifyAuctionStart,
    handleAuctionNewsletter
};