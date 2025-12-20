# SNOZ Contemporary Art Store

🎨 **Professional Online Art Gallery | snoz.store**

Welcome to SNOZ, the contemporary art online store featuring original artworks and limited edition prints by artist Elijah Snoz.

## 🌟 Features

- **Clean Off-White Inspired Design** - Minimalist aesthetic focused on showcasing artwork
- **Mobile-Responsive** - Perfect experience across all devices
- **E-commerce Ready** - Shopping cart, auctions, and commission inquiries
- **SEO Optimized** - Built for search engine visibility
- **Professional Contact System** - Multiple ways for customers to reach out

## 📱 Website Sections

### 🏠 **Homepage** (`index-simple.html`)
- Featured artwork showcase
- Artist introduction
- Studio moments gallery
- Clean navigation

### 🛍️ **Shopping Experience**
- **Cart Page** - Simple checkout process
- **New Arrivals** - Latest artwork releases
- **Auctions** - Live bidding platform

### 📞 **Information Pages**
- **About** - Artist biography and philosophy
- **Contact** - Multiple contact methods and inquiry forms
- **Policies** - Shipping, returns, privacy, and terms

## 🎯 Brand Information

**Artist**: Elijah Snoz  
**Website**: [snoz.store](https://snoz.store)  
**Email**: elijahsnoz@gmail.com | elijah@snoz.store  
**Phone**: +234 706 803 6606  

## 🚀 Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Design**: Off-White inspired minimalism
- **Typography**: Helvetica Neue
- **Icons**: Custom SVG icons
- **Responsive**: Mobile-first approach

## 🎨 Design System

- **Colors**: Black (#000), White (#fff), Gray (#666)
- **Typography**: Helvetica Neue throughout
- **Layout**: Clean grid system with ample white space
- **Logo**: Custom snozlogo.png integration

## 📦 File Structure

```
/
├── index-simple.html          # Homepage
├── about-simple.html          # Artist biography
├── contact-simple.html        # Contact & inquiries
├── cart-simple.html           # Shopping cart
├── new-arrivals-simple.html   # Latest artwork
├── auctions-simple.html       # Auction platform
├── policies-simple.html       # Legal policies
├── css/                       # Stylesheets
├── js/                        # JavaScript files
├── assets/images/             # All images including logo
└── documentation/             # Setup guides
```

## 🌐 Live Website

Visit the live website at: **[snoz.store](https://snoz.store)**

## 📧 Contact

For inquiries about the website or artwork:
- **Email**: elijahsnoz@gmail.com
- **Email**: elijah@snoz.store
- **Phone**: +234 706 803 6606

## 🎨 About the Artist

Elijah Snoz is a contemporary visual artist creating bold, original artworks that challenge perceptions and inspire new perspectives. His work explores the intersection of modern life and artistic expression through vibrant colors, dynamic compositions, and thought-provoking themes.

---

**© 2024 SNOZ | snoz.store | All rights reserved.**

A professional, modern Shopify theme designed specifically for visual artists and creative professionals. Features Instagram-style galleries, green/white/black artistic color scheme, and e-commerce functionality.

## 🎨 Features

- **Instagram-Style Galleries**: Square image grids with hover overlays and engagement metrics
- **Unique Color Scheme**: Green/white/black artistic theme (#00c851, #1b5e20, #a8e6cf)
- **Mobile Responsive**: Optimized for all device sizes
- **Modern Design**: Clean, professional layout with glassmorphism effects
- **E-commerce Ready**: Full Shopify integration with cart, checkout, and product management
- **Customizable**: Extensive theme settings for personalization
- **Performance Optimized**: Fast loading with modern CSS and JavaScript

## 📁 Theme Structure

```
snoz-shopify-theme/
├── assets/                 # CSS, JS, images
│   ├── snoz-theme.css     # Main stylesheet with green theme
│   ├── snoz-theme.js      # Custom JavaScript functionality
│   ├── gallery.js         # Instagram gallery interactions
│   ├── main.js            # Original site functionality
│   └── images/            # All artwork and brand images
├── config/                # Theme configuration
│   └── settings_schema.json
├── layout/                # Theme layout files
│   └── theme.liquid       # Main layout template
├── locales/               # Translation files
│   └── en.default.json    # English translations
├── sections/              # Reusable page sections
│   ├── header.liquid      # Navigation header
│   ├── hero.liquid        # Homepage hero section
│   ├── featured-collection.liquid  # Featured artwork
│   └── footer.liquid      # Website footer
├── snippets/              # Small reusable components
├── templates/             # Page templates
│   ├── index.liquid       # Homepage
│   ├── collection.liquid  # Art collection pages
│   ├── product.liquid     # Individual artwork pages
│   ├── page.liquid        # Static pages
│   └── cart.liquid        # Shopping cart
└── README.md
```

## 🚀 Installation Instructions

### Option 1: Upload to Shopify Admin (Recommended)

1. **Download the theme files**:
   ```bash
   # Create a ZIP file of the theme
   cd /Users/xworld/Desktop/PROGRAMMING/PROGRAMING/alx/shop
   zip -r snoz-shopify-theme.zip snoz-shopify-theme/
   ```

2. **Upload to Shopify**:
   - Go to your Shopify Admin
   - Navigate to **Online Store** > **Themes**
   - Click **Add theme** > **Upload**
   - Select the `snoz-shopify-theme.zip` file
   - Click **Upload**

3. **Customize the theme**:
   - Click **Customize** on your new SNOZ theme
   - Update colors, fonts, and layout in Theme Settings
   - Add your artwork to collections
   - Configure menu and footer links

### Option 2: Deploy via GitHub (Advanced)

1. **Create a GitHub Repository**:
   ```bash
   cd /Users/xworld/Desktop/PROGRAMMING/PROGRAMING/alx/shop/snoz-shopify-theme
   git init
   git add .
   git commit -m "Initial SNOZ Shopify theme"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/snoz-shopify-theme.git
   git push -u origin main
   ```

2. **Connect to Shopify**:
   - Install the Shopify GitHub integration
   - Connect your repository to your Shopify store
   - Deploy the theme directly from GitHub

### Option 3: Shopify CLI (Developer Method)

1. **Install Shopify CLI**:
   ```bash
   npm install -g @shopify/cli @shopify/theme
   ```

2. **Deploy the theme**:
   ```bash
   cd /Users/xworld/Desktop/PROGRAMMING/PROGRAMING/alx/shop/snoz-shopify-theme
   shopify theme push
   ```

## 🎨 Customization Guide

### Colors
The theme uses CSS custom properties for easy color customization:

- **Primary Green**: `#00c851` (buttons, accents)
- **Dark Green**: `#1b5e20` (text, backgrounds)  
- **Light Green**: `#a8e6cf` (highlights, borders)
- **White**: `#ffffff` (backgrounds, text)
- **Black**: `#000000` (text, accents)

### Adding Your Artwork

1. **Create Collections**:
   - Go to **Products** > **Collections**
   - Create collections like "Paintings", "Prints", "Digital Art"

2. **Add Products (Artworks)**:
   - Go to **Products** > **All products** > **Add product**
   - Add high-quality images
   - Set pricing for originals vs. prints
   - Use variants for different sizes/formats

3. **Configure Instagram Gallery**:
   - Upload your artist avatar image
   - Update artist handle in theme settings
   - Set engagement metrics (likes/comments) via metafields

### Menu Configuration

1. **Main Navigation**:
   - Go to **Online Store** > **Navigation**
   - Edit "Main menu" to include your pages
   - Typical structure: Home, Shop, Studio, Blog, About, Contact

2. **Footer Menus**:
   - Create additional menus for footer links
   - Examples: "Quick Links", "Policies", "Social"

## 🖼️ Setting Up Your Artist Portfolio

### Homepage Setup
1. **Hero Section**: Update title, description, and call-to-action buttons
2. **Featured Collection**: Select your best artwork collection
3. **Artist Story**: Add your background and artistic journey
4. **Newsletter**: Set up email collection for art updates

### Product Pages
- **High-Quality Images**: Upload multiple angles and detail shots
- **Detailed Descriptions**: Include inspiration, medium, dimensions
- **Variants**: Offer prints in different sizes
- **SEO**: Optimize titles and descriptions for search

### Collections
- **Studio Work**: Behind-the-scenes and work-in-progress
- **Available Art**: Pieces currently for sale
- **Sold Work**: Portfolio of past pieces (mark as sold out)
- **Commissions**: Custom artwork options

## 📱 Mobile Optimization

The theme is fully responsive with:
- Touch-optimized gallery interactions
- Collapsible mobile navigation
- Optimized image loading
- Mobile-friendly checkout

## 🛠️ Technical Details

### Browser Support
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

### Performance Features
- Lazy loading images
- Optimized CSS and JavaScript
- Compressed assets
- CDN-ready image handling

### SEO Features
- Structured data markup
- Social media meta tags
- Clean URL structure
- Image alt text support

## 🔧 Development Notes

### Key Files
- **`snoz-theme.css`**: Main stylesheet with all custom styling
- **`snoz-theme.js`**: Custom JavaScript for cart and gallery functionality  
- **`gallery.js`**: Instagram-style gallery interactions
- **`theme.liquid`**: Main layout template with Shopify integration

### Custom Features
- Instagram-style product galleries
- Animated cart notifications
- Mobile-responsive navigation
- Lightbox image viewing
- Social engagement simulation

## 🆘 Support

### Common Issues

1. **Images not displaying**: Check file paths in assets folder
2. **Colors not updating**: Clear cache and refresh theme editor
3. **Mobile menu not working**: Ensure JavaScript files are loaded
4. **Cart not working**: Verify Shopify cart settings are enabled

### Getting Help
- Shopify Theme Documentation: https://shopify.dev/themes
- Liquid Template Language: https://shopify.github.io/liquid/
- Shopify Community Forums: https://community.shopify.com/

## 📄 License

This theme is custom-built for SNOZ artist brand. All design elements and code are proprietary.

## 🎯 Next Steps

1. **Upload your theme to Shopify**
2. **Customize colors and settings**  
3. **Add your artwork as products**
4. **Configure collections and navigation**
5. **Test the purchase flow**
6. **Launch your art store!**

---

**Created by**: SNOZ Brand Development  
**Version**: 1.0.0  
**Compatible with**: Shopify OS 2.0+  
**Last Updated**: December 2024