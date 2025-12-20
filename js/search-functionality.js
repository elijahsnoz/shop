/**
 * Professional Search Functionality for SNOZ Art Shop
 * Provides real-time search with filters and categories
 */

class ArtworkSearch {
    constructor() {
        this.artworks = [
            {
                id: 1,
                title: "Dual Reality",
                price: 1,
                originalPrice: 25,
                category: "digital",
                style: "contemporary",
                size: "12x16",
                description: "A mesmerizing exploration of duality and contrast in contemporary art",
                image: "assets/images/The artist/Art for sale/dual.jpg",
                available: true,
                featured: true
            },
            {
                id: 2,
                title: "Midnight Reflections",
                price: 1450,
                originalPrice: 1800,
                category: "original",
                style: "abstract",
                size: "36x48",
                description: "Bold abstract expressionist piece exploring the interplay between darkness and light",
                image: "assets/images/studio & blogs/Art1.jpg",
                available: true,
                featured: true
            },
            {
                id: 3,
                title: "Urban Symphony",
                price: 1180,
                originalPrice: 1400,
                category: "original",
                style: "contemporary",
                size: "30x40",
                description: "Contemporary urban-inspired piece completed this month",
                image: "assets/images/studio & blogs/Art2.JPG",
                available: true,
                featured: true
            },
            {
                id: 4,
                title: "Signature Print Series #7",
                price: 195,
                category: "print",
                style: "signature",
                size: "18x24",
                description: "High-quality giclee print on museum-grade paper",
                image: "assets/images/studio & blogs/Art4.JPG",
                available: true,
                featured: false
            },
            {
                id: 5,
                title: "Collector's Statement #3",
                price: 3200,
                category: "investment",
                style: "contemporary",
                size: "48x60",
                description: "Museum-quality piece with provenance documentation",
                image: "assets/images/studio & blogs/Art5.png",
                available: true,
                featured: false
            }
        ];

        this.filteredArtworks = [...this.artworks];
        this.currentFilters = {
            search: '',
            category: 'all',
            priceRange: 'all',
            style: 'all',
            available: true
        };

        this.initializeSearch();
    }

    initializeSearch() {
        // Create search interface if it doesn't exist
        this.createSearchInterface();
        
        // Bind event listeners
        this.bindEvents();
        
        // Initial render
        this.renderResults();
    }

    createSearchInterface() {
        // Check if search interface already exists
        if (document.getElementById('search-interface')) {
            return;
        }

        // Create search interface HTML
        const searchInterface = document.createElement('div');
        searchInterface.id = 'search-interface';
        searchInterface.className = 'search-interface';
        searchInterface.innerHTML = `
            <div class="search-container">
                <div class="search-header">
                    <h3>🔍 Search Artwork Collection</h3>
                    <button class="search-toggle" onclick="artworkSearch.toggleSearch()">×</button>
                </div>
                
                <div class="search-form">
                    <div class="search-row">
                        <input type="text" id="search-input" placeholder="Search by title, description..." class="search-input">
                        <button class="search-btn" onclick="artworkSearch.search()">Search</button>
                    </div>
                    
                    <div class="filter-row">
                        <select id="category-filter" class="filter-select">
                            <option value="all">All Categories</option>
                            <option value="digital">Digital Art</option>
                            <option value="original">Original Paintings</option>
                            <option value="print">Limited Prints</option>
                            <option value="investment">Investment Pieces</option>
                        </select>
                        
                        <select id="price-filter" class="filter-select">
                            <option value="all">All Prices</option>
                            <option value="under100">Under $100</option>
                            <option value="100to500">$100 - $500</option>
                            <option value="500to1500">$500 - $1,500</option>
                            <option value="over1500">Over $1,500</option>
                        </select>
                        
                        <select id="style-filter" class="filter-select">
                            <option value="all">All Styles</option>
                            <option value="contemporary">Contemporary</option>
                            <option value="abstract">Abstract</option>
                            <option value="signature">Signature Series</option>
                        </select>
                        
                        <button class="clear-filters" onclick="artworkSearch.clearFilters()">Clear All</button>
                    </div>
                </div>
                
                <div class="search-results">
                    <div class="results-header">
                        <span id="results-count">0 artworks found</span>
                        <select id="sort-select" class="sort-select">
                            <option value="relevance">Sort by Relevance</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                            <option value="title">Title A-Z</option>
                        </select>
                    </div>
                    <div id="search-results-grid" class="search-results-grid"></div>
                </div>
            </div>
        `;

        // Add CSS for search interface
        this.addSearchStyles();
        
        // Insert into page
        document.body.appendChild(searchInterface);
    }

    addSearchStyles() {
        if (document.getElementById('search-styles')) {
            return;
        }

        const style = document.createElement('style');
        style.id = 'search-styles';
        style.textContent = `
            .search-interface {
                display: none;
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.9);
                z-index: 10000;
                overflow-y: auto;
                padding: 2rem;
                box-sizing: border-box;
            }

            .search-container {
                max-width: 1200px;
                margin: 0 auto;
                background: white;
                border-radius: 10px;
                padding: 2rem;
                min-height: 80vh;
            }

            .search-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 2rem;
                padding-bottom: 1rem;
                border-bottom: 2px solid #eee;
            }

            .search-header h3 {
                margin: 0;
                color: #333;
                font-size: 1.5rem;
            }

            .search-toggle {
                background: none;
                border: none;
                font-size: 2rem;
                cursor: pointer;
                color: #666;
                padding: 0;
                width: 40px;
                height: 40px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                transition: background-color 0.3s ease;
            }

            .search-toggle:hover {
                background: #f5f5f5;
            }

            .search-row {
                display: flex;
                gap: 1rem;
                margin-bottom: 1rem;
            }

            .search-input {
                flex: 1;
                padding: 12px;
                border: 2px solid #ddd;
                border-radius: 6px;
                font-size: 1rem;
                transition: border-color 0.3s ease;
            }

            .search-input:focus {
                outline: none;
                border-color: #007bff;
            }

            .search-btn {
                background: #007bff;
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 6px;
                cursor: pointer;
                font-weight: 600;
                transition: background-color 0.3s ease;
            }

            .search-btn:hover {
                background: #0056b3;
            }

            .filter-row {
                display: flex;
                gap: 1rem;
                flex-wrap: wrap;
                align-items: center;
            }

            .filter-select, .sort-select {
                padding: 8px 12px;
                border: 1px solid #ddd;
                border-radius: 4px;
                font-size: 0.9rem;
                background: white;
                cursor: pointer;
            }

            .clear-filters {
                background: #6c757d;
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 4px;
                cursor: pointer;
                font-size: 0.9rem;
                transition: background-color 0.3s ease;
            }

            .clear-filters:hover {
                background: #545b62;
            }

            .results-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin: 2rem 0 1rem;
                padding-bottom: 1rem;
                border-bottom: 1px solid #eee;
            }

            .search-results-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
                gap: 2rem;
                margin-top: 2rem;
            }

            .search-result-card {
                border: 1px solid #ddd;
                border-radius: 8px;
                overflow: hidden;
                transition: transform 0.3s ease, box-shadow 0.3s ease;
                background: white;
            }

            .search-result-card:hover {
                transform: translateY(-5px);
                box-shadow: 0 10px 25px rgba(0,0,0,0.1);
            }

            .search-result-image {
                width: 100%;
                height: 200px;
                object-fit: cover;
            }

            .search-result-content {
                padding: 1rem;
            }

            .search-result-title {
                font-weight: 600;
                margin: 0 0 0.5rem;
                color: #333;
            }

            .search-result-price {
                font-size: 1.2rem;
                font-weight: 600;
                color: #007bff;
                margin: 0.5rem 0;
            }

            .search-result-category {
                display: inline-block;
                background: #f8f9fa;
                color: #6c757d;
                padding: 0.25rem 0.5rem;
                border-radius: 4px;
                font-size: 0.8rem;
                margin-bottom: 0.5rem;
            }

            .search-result-description {
                color: #666;
                font-size: 0.9rem;
                line-height: 1.4;
            }

            @media (max-width: 768px) {
                .search-interface {
                    padding: 1rem;
                }
                
                .search-container {
                    padding: 1rem;
                }
                
                .search-row {
                    flex-direction: column;
                }
                
                .filter-row {
                    flex-direction: column;
                    align-items: stretch;
                }
                
                .results-header {
                    flex-direction: column;
                    gap: 1rem;
                    align-items: stretch;
                }
                
                .search-results-grid {
                    grid-template-columns: 1fr;
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    bindEvents() {
        // Search input
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.currentFilters.search = e.target.value;
                this.debounce(() => this.applyFilters(), 300);
            });

            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.search();
                }
            });
        }

        // Filter selects
        ['category-filter', 'price-filter', 'style-filter'].forEach(id => {
            const select = document.getElementById(id);
            if (select) {
                select.addEventListener('change', (e) => {
                    const filterType = id.replace('-filter', '');
                    this.currentFilters[filterType === 'price' ? 'priceRange' : filterType] = e.target.value;
                    this.applyFilters();
                });
            }
        });

        // Sort select
        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.sortResults(e.target.value);
            });
        }
    }

    search() {
        this.applyFilters();
    }

    applyFilters() {
        let filtered = [...this.artworks];

        // Text search
        if (this.currentFilters.search) {
            const searchTerm = this.currentFilters.search.toLowerCase();
            filtered = filtered.filter(artwork =>
                artwork.title.toLowerCase().includes(searchTerm) ||
                artwork.description.toLowerCase().includes(searchTerm) ||
                artwork.style.toLowerCase().includes(searchTerm) ||
                artwork.category.toLowerCase().includes(searchTerm)
            );
        }

        // Category filter
        if (this.currentFilters.category !== 'all') {
            filtered = filtered.filter(artwork =>
                artwork.category === this.currentFilters.category
            );
        }

        // Price filter
        if (this.currentFilters.priceRange !== 'all') {
            filtered = filtered.filter(artwork => {
                const price = artwork.price;
                switch (this.currentFilters.priceRange) {
                    case 'under100': return price < 100;
                    case '100to500': return price >= 100 && price <= 500;
                    case '500to1500': return price > 500 && price <= 1500;
                    case 'over1500': return price > 1500;
                    default: return true;
                }
            });
        }

        // Style filter
        if (this.currentFilters.style !== 'all') {
            filtered = filtered.filter(artwork =>
                artwork.style === this.currentFilters.style
            );
        }

        // Availability filter
        if (this.currentFilters.available) {
            filtered = filtered.filter(artwork => artwork.available);
        }

        this.filteredArtworks = filtered;
        this.renderResults();
    }

    sortResults(sortBy) {
        switch (sortBy) {
            case 'price-low':
                this.filteredArtworks.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                this.filteredArtworks.sort((a, b) => b.price - a.price);
                break;
            case 'title':
                this.filteredArtworks.sort((a, b) => a.title.localeCompare(b.title));
                break;
            default:
                // Relevance (featured first, then by price)
                this.filteredArtworks.sort((a, b) => {
                    if (a.featured && !b.featured) return -1;
                    if (!a.featured && b.featured) return 1;
                    return a.price - b.price;
                });
        }
        this.renderResults();
    }

    renderResults() {
        const resultsGrid = document.getElementById('search-results-grid');
        const resultsCount = document.getElementById('results-count');

        if (!resultsGrid || !resultsCount) return;

        resultsCount.textContent = `${this.filteredArtworks.length} artwork${this.filteredArtworks.length !== 1 ? 's' : ''} found`;

        if (this.filteredArtworks.length === 0) {
            resultsGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 3rem;">
                    <h3>No artworks found</h3>
                    <p>Try adjusting your search criteria or filters</p>
                </div>
            `;
            return;
        }

        resultsGrid.innerHTML = this.filteredArtworks.map(artwork => `
            <div class="search-result-card">
                <img src="${artwork.image}" alt="${artwork.title}" class="search-result-image">
                <div class="search-result-content">
                    <div class="search-result-category">${artwork.category.toUpperCase()}</div>
                    <h4 class="search-result-title">${artwork.title}</h4>
                    <div class="search-result-price" data-price="${artwork.price}">
                        $${artwork.price.toLocaleString()}
                        ${artwork.originalPrice ? `<span style="text-decoration: line-through; color: #999; margin-left: 0.5rem;">$${artwork.originalPrice.toLocaleString()}</span>` : ''}
                    </div>
                    <p class="search-result-description">${artwork.description}</p>
                    <button class="btn btn-primary" onclick="addToCart(${artwork.id}, '${artwork.title}', ${artwork.price}, '${artwork.image}')">
                        Add to Cart
                    </button>
                </div>
            </div>
        `).join('');

        // Update prices with current currency if converter is available
        if (window.currencyConverter) {
            window.currencyConverter.updatePrices();
        }
    }

    clearFilters() {
        this.currentFilters = {
            search: '',
            category: 'all',
            priceRange: 'all',
            style: 'all',
            available: true
        };

        // Reset form elements
        document.getElementById('search-input').value = '';
        document.getElementById('category-filter').value = 'all';
        document.getElementById('price-filter').value = 'all';
        document.getElementById('style-filter').value = 'all';
        document.getElementById('sort-select').value = 'relevance';

        this.filteredArtworks = [...this.artworks];
        this.renderResults();
    }

    toggleSearch() {
        const searchInterface = document.getElementById('search-interface');
        if (searchInterface) {
            searchInterface.style.display = searchInterface.style.display === 'block' ? 'none' : 'block';
            if (searchInterface.style.display === 'block') {
                document.getElementById('search-input').focus();
            }
        }
    }

    showSearch() {
        const searchInterface = document.getElementById('search-interface');
        if (searchInterface) {
            searchInterface.style.display = 'block';
            document.getElementById('search-input').focus();
        }
    }

    hideSearch() {
        const searchInterface = document.getElementById('search-interface');
        if (searchInterface) {
            searchInterface.style.display = 'none';
        }
    }

    debounce(func, wait) {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(func, wait);
    }
}

// Initialize search when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.artworkSearch = new ArtworkSearch();
});

// Add search button to navigation
function addSearchButton() {
    const navMenus = document.querySelectorAll('.nav-menu');
    navMenus.forEach(navMenu => {
        if (!navMenu.querySelector('.search-button')) {
            const searchLi = document.createElement('li');
            searchLi.innerHTML = '<a href="#" class="search-button" onclick="artworkSearch.showSearch(); return false;">🔍 Search</a>';
            navMenu.insertBefore(searchLi, navMenu.lastElementChild);
        }
    });
}

// Add search button when DOM loads
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(addSearchButton, 100);
});