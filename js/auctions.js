/**
 * SNOZ Auction System - Frontend Implementation
 * 
 * Future Shopify Integration Notes:
 * - Replace mockAuctionData with Shopify API calls
 * - Replace localStorage with Shopify customer accounts
 * - Replace setTimeout with real-time WebSocket connections
 * - Convert bid submission to Shopify checkout process
 * - Integrate with Shopify Apps for auction management
 */

class SnozAuctionSystem {
    constructor() {
        this.auctions = [];
        this.timers = new Map();
        this.userBids = this.loadUserBids();
        
        // Initialize system
        this.loadAuctionData();
        this.bindEvents();
        
        console.log('SNOZ Auction System initialized');
    }
    
    /**
     * Load auction data - Future: Replace with Shopify API
     */
    loadAuctionData() {
        // Mock data - In Shopify this will be replaced with:
        // - Liquid template data
        // - Shopify Admin API calls
        // - Third-party auction app integration
        this.auctions = [
            {
                id: 'auction_001',
                title: 'Abstract Rebellion #7',
                artist: 'Elijah Snoz',
                description: 'A powerful statement piece that explores themes of urban resistance and contemporary social commentary. Mixed media on canvas with bold geometric forms and explosive color dynamics.',
                image: 'assets/images/studio & blogs/Art1.jpg',
                startingPrice: 800,
                currentBid: 1250,
                bidIncrement: 50,
                startDate: new Date('2024-12-15T09:00:00'),
                endDate: new Date('2024-12-25T21:00:00'),
                status: 'live',
                bidHistory: [
                    { bidder: 'Bidder#142', amount: 800, time: new Date('2024-12-15T09:15:00') },
                    { bidder: 'Bidder#089', amount: 850, time: new Date('2024-12-15T10:22:00') },
                    { bidder: 'Bidder#256', amount: 950, time: new Date('2024-12-16T14:30:00') },
                    { bidder: 'Bidder#142', amount: 1000, time: new Date('2024-12-17T08:45:00') },
                    { bidder: 'Bidder#331', amount: 1100, time: new Date('2024-12-18T12:15:00') },
                    { bidder: 'Bidder#089', amount: 1250, time: new Date('2024-12-19T09:30:00') }
                ],
                dimensions: '36" x 48"',
                medium: 'Mixed Media on Canvas',
                year: 2024
            },
            {
                id: 'auction_002',
                title: 'Urban Dreams Collection - Piece #3',
                artist: 'Elijah Snoz',
                description: 'Part of the acclaimed Urban Dreams series, this piece captures the essence of modern city life through abstract expressionism and contemporary color theory.',
                image: 'assets/images/studio & blogs/Art2.JPG',
                startingPrice: 600,
                currentBid: 600,
                bidIncrement: 25,
                startDate: new Date('2024-12-20T12:00:00'),
                endDate: new Date('2024-12-28T20:00:00'),
                status: 'upcoming',
                bidHistory: [],
                dimensions: '24" x 36"',
                medium: 'Acrylic on Canvas',
                year: 2024
            },
            {
                id: 'auction_003',
                title: 'Metamorphosis Series - Limited Edition',
                artist: 'Elijah Snoz',
                description: 'An extraordinary piece from the Metamorphosis series, exploring transformation and growth through bold visual metaphors and innovative techniques.',
                image: 'assets/images/studio & blogs/Art3.JPG',
                startingPrice: 1200,
                currentBid: 2100,
                bidIncrement: 100,
                startDate: new Date('2024-12-01T10:00:00'),
                endDate: new Date('2024-12-18T22:00:00'),
                status: 'ended',
                bidHistory: [
                    { bidder: 'Bidder#445', amount: 1200, time: new Date('2024-12-01T10:30:00') },
                    { bidder: 'Bidder#167', amount: 1400, time: new Date('2024-12-02T15:20:00') },
                    { bidder: 'Bidder#298', amount: 1600, time: new Date('2024-12-05T11:45:00') },
                    { bidder: 'Bidder#445', amount: 1800, time: new Date('2024-12-10T16:30:00') },
                    { bidder: 'Bidder#512', amount: 2100, time: new Date('2024-12-15T19:22:00') }
                ],
                dimensions: '30" x 40"',
                medium: 'Mixed Media with Digital Elements',
                year: 2024
            },
            {
                id: 'auction_004',
                title: 'Emergence - Original Masterpiece',
                artist: 'Elijah Snoz',
                description: 'A culminating work that represents years of artistic evolution. This piece showcases advanced techniques in layering, texture, and contemporary color application.',
                image: 'assets/images/studio & blogs/Art4.JPG',
                startingPrice: 1500,
                currentBid: 1750,
                bidIncrement: 75,
                startDate: new Date('2024-12-19T08:00:00'),
                endDate: new Date('2024-12-30T23:59:59'),
                status: 'live',
                bidHistory: [
                    { bidder: 'Bidder#223', amount: 1500, time: new Date('2024-12-19T08:15:00') },
                    { bidder: 'Bidder#756', amount: 1575, time: new Date('2024-12-19T10:42:00') },
                    { bidder: 'Bidder#334', amount: 1650, time: new Date('2024-12-19T13:20:00') },
                    { bidder: 'Bidder#223', amount: 1750, time: new Date('2024-12-19T15:05:00') }
                ],
                dimensions: '48" x 60"',
                medium: 'Oil and Acrylic on Canvas',
                year: 2024
            }
        ];
        
        // Update auction statuses based on current time
        this.updateAuctionStatuses();
    }
    
    /**
     * Update auction statuses based on current time
     * Future: This will be handled by Shopify backend/cron jobs
     */
    updateAuctionStatuses() {
        const now = new Date();
        
        this.auctions.forEach(auction => {
            if (now < auction.startDate) {
                auction.status = 'upcoming';
            } else if (now >= auction.startDate && now < auction.endDate) {
                auction.status = 'live';
            } else {
                auction.status = 'ended';
            }
        });
    }
    
    /**
     * Render auctions grid on listing page
     */
    renderAuctionsGrid(containerId = 'auctionsGrid') {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = '';
        
        this.auctions.forEach(auction => {
            const auctionCard = this.createAuctionCard(auction);
            container.appendChild(auctionCard);
        });
        
        // Start timers for live auctions
        this.startCountdownTimers();
    }
    
    /**
     * Create individual auction card component
     * Future: Convert to Liquid template partial
     */
    createAuctionCard(auction) {
        const card = document.createElement('div');
        card.className = `auction-card ${auction.status}`;
        card.dataset.auctionId = auction.id;
        
        const statusBadge = this.getStatusBadge(auction.status);
        const countdownHtml = auction.status === 'live' ? this.getCountdownHtml(auction) : 
                             auction.status === 'upcoming' ? this.getUpcomingHtml(auction) :
                             '<div class="auction-countdown ended"><div class="countdown-label">Auction Ended</div></div>';
        
        const biddingSection = auction.status === 'live' ? this.getBiddingHtml(auction) : 
                              auction.status === 'ended' ? `<div class="auction-bidding"><p style="text-align: center; color: var(--auction-ended);">Final Price: $${auction.currentBid.toLocaleString()}</p></div>` :
                              '<div class="auction-bidding"><p style="text-align: center; color: var(--auction-upcoming);">Bidding opens soon</p></div>';
        
        card.innerHTML = `
            <div class="auction-status ${auction.status}">${statusBadge}</div>
            <div class="auction-image">
                <img src="${auction.image}" alt="${auction.title}" loading="lazy">
            </div>
            <div class="auction-content">
                <h3 class="auction-artwork-title">${auction.title}</h3>
                <p class="auction-artist">by ${auction.artist}</p>
                
                <div class="auction-pricing">
                    <div class="auction-current-bid">
                        <span class="auction-bid-label">Current Bid:</span>
                        <span class="auction-bid-amount">$${auction.currentBid.toLocaleString()}</span>
                    </div>
                    <div class="auction-starting-price">Starting price: $${auction.startingPrice.toLocaleString()}</div>
                </div>
                
                ${countdownHtml}
                ${biddingSection}
                
                <div style="text-align: center; margin-top: 1rem;">
                    <a href="auctions/detail.html?id=${auction.id}" class="auction-btn-secondary" style="text-decoration: none; color: var(--snoz-primary); font-weight: 600;">View Details →</a>
                </div>
            </div>
        `;
        
        return card;
    }
    
    /**
     * Get status badge text
     */
    getStatusBadge(status) {
        switch(status) {
            case 'live': return 'Live Auction';
            case 'upcoming': return 'Starting Soon';
            case 'ended': return 'Auction Ended';
            default: return 'Unknown';
        }
    }
    
    /**
     * Generate countdown HTML for live auctions
     */
    getCountdownHtml(auction) {
        return `
            <div class="auction-countdown live" id="countdown-${auction.id}">
                <div class="countdown-label">Auction ends in:</div>
                <div class="countdown-timer" id="timer-${auction.id}">Loading...</div>
            </div>
        `;
    }
    
    /**
     * Generate upcoming auction HTML
     */
    getUpcomingHtml(auction) {
        return `
            <div class="auction-countdown upcoming" id="countdown-${auction.id}">
                <div class="countdown-label">Auction starts in:</div>
                <div class="countdown-timer" id="timer-${auction.id}">Loading...</div>
            </div>
        `;
    }
    
    /**
     * Generate bidding form HTML
     * Future: Replace with Shopify checkout integration
     */
    getBiddingHtml(auction) {
        const minBid = auction.currentBid + auction.bidIncrement;
        
        return `
            <div class="auction-bidding">
                <div class="bid-increment-info">Minimum bid: $${minBid.toLocaleString()} (increment: $${auction.bidIncrement})</div>
                <div class="auction-bid-input">
                    <input 
                        type="number" 
                        class="bid-amount-input" 
                        placeholder="Enter bid amount"
                        min="${minBid}"
                        step="${auction.bidIncrement}"
                        data-auction-id="${auction.id}"
                    >
                    <button class="auction-bid-btn" onclick="snozAuctions.submitBid('${auction.id}')">
                        Place Bid
                    </button>
                </div>
                <div id="bid-message-${auction.id}"></div>
                
                <div class="bid-history">
                    <div class="bid-history-title">Recent Bids</div>
                    ${this.getBidHistoryHtml(auction.bidHistory.slice(-3).reverse())}
                </div>
            </div>
        `;
    }
    
    /**
     * Generate bid history HTML
     */
    getBidHistoryHtml(bidHistory) {
        if (!bidHistory || bidHistory.length === 0) {
            return '<p style="font-size: 0.8rem; color: var(--snoz-secondary); text-align: center;">No bids yet</p>';
        }
        
        return bidHistory.map(bid => `
            <div class="bid-entry">
                <span class="bid-user">${bid.bidder}</span>
                <span class="bid-amount-history">$${bid.amount.toLocaleString()}</span>
                <span class="bid-time">${this.formatTime(bid.time)}</span>
            </div>
        `).join('');
    }
    
    /**
     * Start countdown timers for all live/upcoming auctions
     * Future: Replace with WebSocket real-time updates
     */
    startCountdownTimers() {
        this.auctions.forEach(auction => {
            if (auction.status === 'live' || auction.status === 'upcoming') {
                this.startCountdown(auction);
            }
        });
    }
    
    /**
     * Start individual countdown timer
     */
    startCountdown(auction) {
        const timerId = `timer-${auction.id}`;
        const endDate = auction.status === 'live' ? auction.endDate : auction.startDate;
        
        const timer = setInterval(() => {
            const now = new Date().getTime();
            const distance = endDate.getTime() - now;
            
            if (distance < 0) {
                clearInterval(timer);
                this.timers.delete(auction.id);
                
                if (auction.status === 'upcoming') {
                    auction.status = 'live';
                    this.renderAuctionsGrid(); // Refresh view
                } else {
                    auction.status = 'ended';
                    document.getElementById(timerId).innerHTML = 'Auction Ended';
                }
                return;
            }
            
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            
            const timerElement = document.getElementById(timerId);
            if (timerElement) {
                if (days > 0) {
                    timerElement.innerHTML = `${days}d ${hours}h ${minutes}m ${seconds}s`;
                } else {
                    timerElement.innerHTML = `${hours}h ${minutes}m ${seconds}s`;
                }
            }
        }, 1000);
        
        this.timers.set(auction.id, timer);
    }
    
    /**
     * Submit bid - Frontend simulation
     * Future: Replace with Shopify checkout process
     */
    submitBid(auctionId) {
        const auction = this.auctions.find(a => a.id === auctionId);
        if (!auction || auction.status !== 'live') {
            this.showBidMessage(auctionId, 'Auction is not currently accepting bids', 'error');
            return;
        }
        
        const input = document.querySelector(`input[data-auction-id="${auctionId}"]`);
        const bidAmount = parseInt(input.value);
        const minBid = auction.currentBid + auction.bidIncrement;
        
        // Validation
        if (!bidAmount || bidAmount < minBid) {
            this.showBidMessage(auctionId, `Minimum bid is $${minBid.toLocaleString()}`, 'error');
            input.classList.add('error');
            setTimeout(() => input.classList.remove('error'), 3000);
            return;
        }
        
        // Simulate bid submission (Future: Replace with Shopify API call)
        this.processBid(auctionId, bidAmount);
    }
    
    /**
     * Process bid submission
     * Future: This will be handled by Shopify backend
     */
    processBid(auctionId, bidAmount) {
        const auction = this.auctions.find(a => a.id === auctionId);
        const bidder = this.generateBidderName();
        
        // Update auction data
        auction.currentBid = bidAmount;
        auction.bidHistory.push({
            bidder: bidder,
            amount: bidAmount,
            time: new Date()
        });
        
        // Save to localStorage (Future: Save to Shopify customer account)
        this.saveUserBid(auctionId, bidAmount);
        
        // Update UI
        this.showBidMessage(auctionId, 'Bid placed successfully! You are now the highest bidder.', 'success');
        this.renderAuctionsGrid(); // Refresh to show updated bid
        
        // Clear input
        const input = document.querySelector(`input[data-auction-id="${auctionId}"]`);
        if (input) input.value = '';
    }
    
    /**
     * Generate anonymous bidder name
     * Future: Use Shopify customer data with privacy controls
     */
    generateBidderName() {
        return `Bidder#${Math.floor(Math.random() * 900) + 100}`;
    }
    
    /**
     * Show bid message feedback
     */
    showBidMessage(auctionId, message, type) {
        const messageContainer = document.getElementById(`bid-message-${auctionId}`);
        if (!messageContainer) return;
        
        messageContainer.innerHTML = `<div class="bid-message ${type}">${message}</div>`;
        
        setTimeout(() => {
            messageContainer.innerHTML = '';
        }, 5000);
    }
    
    /**
     * Load user bids from localStorage
     * Future: Load from Shopify customer account
     */
    loadUserBids() {
        try {
            return JSON.parse(localStorage.getItem('snozUserBids')) || {};
        } catch {
            return {};
        }
    }
    
    /**
     * Save user bid to localStorage
     * Future: Save to Shopify customer account
     */
    saveUserBid(auctionId, amount) {
        this.userBids[auctionId] = {
            amount,
            timestamp: new Date().toISOString()
        };
        localStorage.setItem('snozUserBids', JSON.stringify(this.userBids));
    }
    
    /**
     * Format time for display
     */
    formatTime(date) {
        return new Intl.DateTimeFormat('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        }).format(date);
    }
    
    /**
     * Bind global event listeners
     */
    bindEvents() {
        // Handle window resize for responsive layouts
        window.addEventListener('resize', this.debounce(() => {
            this.renderAuctionsGrid();
        }, 250));
        
        // Handle page visibility for timer efficiency
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                // Pause timers when page hidden (battery optimization)
                this.timers.forEach(timer => clearInterval(timer));
            } else {
                // Restart timers when page visible
                this.updateAuctionStatuses();
                this.startCountdownTimers();
            }
        });
    }
    
    /**
     * Utility: Debounce function
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    /**
     * Get auction by ID
     */
    getAuction(id) {
        return this.auctions.find(auction => auction.id === id);
    }
    
    /**
     * Cleanup method for SPA navigation
     * Future: Important for Shopify theme switching
     */
    destroy() {
        this.timers.forEach(timer => clearInterval(timer));
        this.timers.clear();
        console.log('SNOZ Auction System destroyed');
    }
}

// Initialize global auction system
// Future: This will be integrated into Shopify theme's main.js
let snozAuctions;

document.addEventListener('DOMContentLoaded', function() {
    snozAuctions = new SnozAuctionSystem();
    
    // Check if we're on the auctions page
    const auctionsGrid = document.getElementById('auctionsGrid');
    if (auctionsGrid) {
        snozAuctions.renderAuctionsGrid();
    }
    
    // Check if we're on auction detail page
    const urlParams = new URLSearchParams(window.location.search);
    const auctionId = urlParams.get('id');
    if (auctionId && window.location.pathname.includes('detail.html')) {
        renderAuctionDetail(auctionId);
    }
});

/**
 * Render auction detail page
 * Future: Convert to Liquid template
 */
function renderAuctionDetail(auctionId) {
    const auction = snozAuctions.getAuction(auctionId);
    if (!auction) {
        document.body.innerHTML = '<div class="auction-error">Auction not found</div>';
        return;
    }
    
    // This will be replaced with Liquid template in Shopify
    const detailContainer = document.getElementById('auctionDetail');
    if (detailContainer) {
        detailContainer.innerHTML = `
            <div class="auction-detail-grid">
                <div class="auction-detail-image">
                    <div class="auction-status ${auction.status}">${snozAuctions.getStatusBadge(auction.status)}</div>
                    <img src="../${auction.image}" alt="${auction.title}">
                </div>
                <div class="auction-detail-info">
                    <h1 class="auction-detail-title">${auction.title}</h1>
                    <p class="auction-detail-artist">by ${auction.artist}</p>
                    
                    <div class="auction-description">
                        <p>${auction.description}</p>
                        <p><strong>Medium:</strong> ${auction.medium}</p>
                        <p><strong>Dimensions:</strong> ${auction.dimensions}</p>
                        <p><strong>Year:</strong> ${auction.year}</p>
                    </div>
                    
                    <div class="auction-pricing">
                        <div class="auction-current-bid">
                            <span class="auction-bid-label">Current Bid:</span>
                            <span class="auction-bid-amount">$${auction.currentBid.toLocaleString()}</span>
                        </div>
                        <div class="auction-starting-price">Starting price: $${auction.startingPrice.toLocaleString()}</div>
                    </div>
                    
                    ${auction.status === 'live' ? snozAuctions.getCountdownHtml(auction) : ''}
                    ${auction.status === 'live' ? snozAuctions.getBiddingHtml(auction) : ''}
                </div>
            </div>
        `;
        
        if (auction.status === 'live') {
            snozAuctions.startCountdown(auction);
        }
    }
}

// Export for module systems (Future Shopify integration)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SnozAuctionSystem;
}