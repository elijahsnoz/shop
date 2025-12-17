// SNOZ Shop - Main JavaScript
// Simple, clean functionality for the frontend shop

// Product data - easily replaceable for Shopify migration
const products = {
  originalArt: [
    {
      id: 'art-001',
      title: 'Abstract Expression #1',
      price: 299.99,
      description: 'Original digital artwork exploring form and color',
      image: 'https://via.placeholder.com/300x300/2c3e50/ffffff?text=Art+1',
      category: 'Original Art'
    },
    {
      id: 'art-002',
      title: 'Urban Landscape',
      price: 449.99,
      description: 'Mixed media piece capturing city energy',
      image: 'https://via.placeholder.com/300x300/e74c3c/ffffff?text=Art+2',
      category: 'Original Art'
    }
  ],
  prints: [
    {
      id: 'print-001',
      title: 'Abstract Expression #1 Print',
      price: 29.99,
      description: 'High-quality print of original artwork',
      image: 'https://via.placeholder.com/300x300/f39c12/ffffff?text=Print+1',
      category: 'Prints'
    },
    {
      id: 'print-002',
      title: 'Urban Landscape Print',
      price: 39.99,
      description: 'Gallery-quality print on premium paper',
      image: 'https://via.placeholder.com/300x300/9b59b6/ffffff?text=Print+2',
      category: 'Prints'
    }
  ],
  apparel: [
    {
      id: 'apparel-001',
      title: 'SNOZ Logo Tee',
      price: 24.99,
      description: 'Premium cotton t-shirt with signature logo',
      image: 'https://via.placeholder.com/300x300/1abc9c/ffffff?text=Tee',
      category: 'Apparel & Accessories'
    },
    {
      id: 'apparel-002',
      title: 'Artist Hoodie',
      price: 49.99,
      description: 'Comfortable hoodie for creative souls',
      image: 'https://via.placeholder.com/300x300/34495e/ffffff?text=Hoodie',
      category: 'Apparel & Accessories'
    }
  ],
  books: [
    {
      id: 'book-001',
      title: 'SNOZ: Art & Process',
      price: 19.99,
      description: 'Behind-the-scenes look at the creative process',
      image: 'https://via.placeholder.com/300x300/8e44ad/ffffff?text=Book+1',
      category: 'Books'
    }
  ]
};

// Mobile menu functionality
function initMobileMenu() {
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      nav.classList.toggle('active');
    });
    
    // Close menu when clicking nav links
    nav.addEventListener('click', (e) => {
      if (e.target.classList.contains('nav-link')) {
        nav.classList.remove('active');
      }
    });
  }
}

// Product filtering functionality
function initProductFilter() {
  const filterButtons = document.querySelectorAll('.category-btn');
  const productGrid = document.querySelector('.product-grid');
  
  if (!filterButtons.length || !productGrid) return;
  
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      // Update active button
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      
      // Filter products
      const category = button.dataset.category;
      const filteredProducts = category === 'all' 
        ? getAllProducts() 
        : getProductsByCategory(category);
      
      renderProducts(filteredProducts, productGrid);
    });
  });
}

// Product rendering
function renderProducts(productArray, container) {
  if (!container) return;
  
  container.innerHTML = productArray.map(product => `
    <a href="product.html?id=${product.id}" class="product-card">
      <img src="${product.image}" alt="${product.title}" class="product-image">
      <div class="product-info">
        <h3 class="product-title">${product.title}</h3>
        <p class="product-description">${product.description}</p>
        <p class="product-price">$${product.price}</p>
      </div>
    </a>
  `).join('');
}

// Product data helpers
function getAllProducts() {
  return [
    ...products.originalArt,
    ...products.prints,
    ...products.apparel,
    ...products.books
  ];
}

function getProductsByCategory(category) {
  switch(category) {
    case 'original-art':
      return products.originalArt;
    case 'prints':
      return products.prints;
    case 'apparel':
      return products.apparel;
    case 'books':
      return products.books;
    default:
      return getAllProducts();
  }
}

function getFeaturedProducts(count = 4) {
  const allProducts = getAllProducts();
  return allProducts.slice(0, count);
}

function getProductById(id) {
  const allProducts = getAllProducts();
  return allProducts.find(product => product.id === id);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initProductFilter();
  
  // Load featured products on home page
  const featuredGrid = document.querySelector('#featured-products');
  if (featuredGrid) {
    renderProducts(getFeaturedProducts(), featuredGrid);
  }
  
  // Load all products on shop page
  const shopGrid = document.querySelector('#shop-products');
  if (shopGrid) {
    renderProducts(getAllProducts(), shopGrid);
  }
  
  // Load single product on product page
  const productDetail = document.querySelector('#product-detail');
  if (productDetail) {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    const product = getProductById(productId);
    
    if (product) {
      renderProductDetail(product, productDetail);
    } else {
      productDetail.innerHTML = '<p>Product not found.</p>';
    }
  }
});

// Product detail rendering
function renderProductDetail(product, container) {
  if (!container || !product) return;
  
  container.innerHTML = `
    <div class="product-detail-grid">
      <div class="product-detail-image">
        <img src="${product.image}" alt="${product.title}">
      </div>
      <div class="product-detail-info">
        <h1>${product.title}</h1>
        <p class="product-detail-price">$${product.price}</p>
        <p class="product-detail-description">${product.description}</p>
        <button class="btn btn-primary add-to-cart-btn">Add to Cart</button>
        <p class="shopify-note">
          <small>Note: Cart functionality will be handled by Shopify when migrated.</small>
        </p>
      </div>
    </div>
  `;
}