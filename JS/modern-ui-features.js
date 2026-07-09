// Modern UI Utilities for NovaCart
// Includes toast notifications, wishlist functionality, and search features

class NovaCartUI {
  constructor() {
    this.wishlistKey = "novacart_wishlist";
    this.init();
  }

  init() {
    this.createToastContainer();
    this.createWishlistUI();
    this.bindEvents();
  }

  // Toast Notification System
  createToastContainer() {
    if (document.getElementById("toast-container")) return;

    const container = document.createElement("div");
    container.id = "toast-container";
    container.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      pointer-events: none;
    `;
    document.body.appendChild(container);
  }

  showToast(message, type = "success", duration = 3000) {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
      background: ${this.getToastColor(type)};
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      margin-bottom: 10px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      font-weight: 500;
      font-size: 14px;
      pointer-events: auto;
      cursor: pointer;
      animation: slideInRight 0.3s ease-out;
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 250px;
    `;

    const icon = this.getToastIcon(type);
    toast.innerHTML = `
      <span style="font-size: 18px;">${icon}</span>
      <span>${message}</span>
      <span style="margin-left: auto; font-size: 20px; opacity: 0.7;">&times;</span>
    `;

    container.appendChild(toast);

    // Auto remove
    const timeout = setTimeout(() => {
      this.removeToast(toast);
    }, duration);

    // Click to dismiss
    toast.addEventListener("click", () => {
      clearTimeout(timeout);
      this.removeToast(toast);
    });
  }

  removeToast(toast) {
    toast.style.animation = "fadeOut 0.3s ease-out";
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }

  getToastColor(type) {
    const colors = {
      success: "#28a745",
      error: "#dc3545",
      warning: "#ffc107",
      info: "#17a2b8",
    };
    return colors[type] || colors.info;
  }

  getToastIcon(type) {
    const icons = {
      success: "✓",
      error: "✕",
      warning: "⚠",
      info: "ℹ",
    };
    return icons[type] || icons.info;
  }

  // Wishlist Functionality
  createWishlistUI() {
    // Add wishlist button to product cards
    const productCards = document.querySelectorAll(".product-card");
    productCards.forEach((card) => {
      this.addWishlistButton(card);
    });

    // Create wishlist panel
    this.createWishlistPanel();
  }

  addWishlistButton(card) {
    if (card.querySelector(".wishlist-btn")) return;

    const btn = document.createElement("button");
    btn.className = "wishlist-btn";
    btn.innerHTML = "♥";
    btn.style.cssText = `
      position: absolute;
      top: 10px;
      right: 10px;
      background: rgba(255, 255, 255, 0.9);
      border: 2px solid #ddd;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      cursor: pointer;
      font-size: 18px;
      color: #ccc;
      transition: all 0.3s ease;
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: center;
    `;

    const productLink = card.querySelector("a");
    const productName =
      card.querySelector(".product-name")?.textContent || "Product";
    const productPrice =
      card.querySelector(".product-price")?.textContent || "$0.00";
    const productImage = card.querySelector(".product-image")?.src || "";

    const productData = {
      id: this.generateProductId(productName),
      name: productName,
      price: productPrice,
      image: productImage,
      url: productLink?.href || "#",
    };

    // Check if already in wishlist
    const wishlist = this.getWishlist();
    const isInWishlist = wishlist.some((item) => item.id === productData.id);

    if (isInWishlist) {
      btn.style.color = "#e74c3c";
      btn.style.borderColor = "#e74c3c";
    }

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.toggleWishlist(productData, btn);
    });

    card.style.position = "relative";
    card.appendChild(btn);
  }

  toggleWishlist(product, btn) {
    const wishlist = this.getWishlist();
    const existingIndex = wishlist.findIndex((item) => item.id === product.id);

    if (existingIndex > -1) {
      // Remove from wishlist
      wishlist.splice(existingIndex, 1);
      btn.style.color = "#ccc";
      btn.style.borderColor = "#ddd";
      this.showToast("Removed from wishlist", "info");
    } else {
      // Add to wishlist
      wishlist.push(product);
      btn.style.color = "#e74c3c";
      btn.style.borderColor = "#e74c3c";
      this.showToast("Added to wishlist!", "success");
    }

    this.saveWishlist(wishlist);
    this.updateWishlistCount();
  }

  createWishlistPanel() {
    if (document.getElementById("wishlist-panel")) return;

    const panel = document.createElement("div");
    panel.id = "wishlist-panel";
    panel.style.cssText = `
      position: fixed;
      top: 0;
      right: -400px;
      width: 350px;
      height: 100vh;
      background: white;
      box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
      z-index: 10001;
      transition: right 0.3s ease;
      overflow-y: auto;
      padding: 20px;
    `;

    panel.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 2px solid #eee; padding-bottom: 15px;">
        <h3 style="margin: 0; color: #6b4b8a;">My Wishlist <span id="wishlist-count" style="font-size: 14px; color: #666;">(0)</span></h3>
        <button id="close-wishlist" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #666;">&times;</button>
      </div>
      <div id="wishlist-items" style="display: flex; flex-direction: column; gap: 15px;">
        <!-- Wishlist items will be inserted here -->
      </div>
    `;

    document.body.appendChild(panel);

    // Add wishlist toggle button to header
    this.addWishlistToggleButton();

    // Bind events
    document.getElementById("close-wishlist").addEventListener("click", () => {
      this.hideWishlistPanel();
    });

    document.getElementById("wishlist-toggle").addEventListener("click", () => {
      this.showWishlistPanel();
    });
  }

  addWishlistToggleButton() {
    const header = document.querySelector(".navbar");
    if (!header || document.getElementById("wishlist-toggle")) return;

    const toggleBtn = document.createElement("button");
    toggleBtn.id = "wishlist-toggle";
    toggleBtn.innerHTML =
      '♥ <span id="wishlist-badge" style="background: #e74c3c; color: white; border-radius: 50%; padding: 2px 6px; font-size: 12px; margin-left: 5px;">0</span>';
    toggleBtn.style.cssText = `
      background: none;
      border: none;
      color: white;
      font-size: 18px;
      cursor: pointer;
      padding: 8px 12px;
      border-radius: 6px;
      transition: background-color 0.3s ease;
      display: flex;
      align-items: center;
    `;

    toggleBtn.addEventListener("mouseenter", () => {
      toggleBtn.style.backgroundColor = "rgba(255, 255, 255, 0.1)";
    });

    toggleBtn.addEventListener("mouseleave", () => {
      toggleBtn.style.backgroundColor = "transparent";
    });

    header.appendChild(toggleBtn);
    this.updateWishlistCount();
  }

  showWishlistPanel() {
    const panel = document.getElementById("wishlist-panel");
    if (panel) {
      panel.style.right = "0";
      this.renderWishlistItems();
    }
  }

  hideWishlistPanel() {
    const panel = document.getElementById("wishlist-panel");
    if (panel) {
      panel.style.right = "-400px";
    }
  }

  renderWishlistItems() {
    const container = document.getElementById("wishlist-items");
    const wishlist = this.getWishlist();

    if (wishlist.length === 0) {
      container.innerHTML =
        '<p style="text-align: center; color: #666; margin: 40px 0;">Your wishlist is empty</p>';
      return;
    }

    container.innerHTML = wishlist
      .map(
        (item) => `
      <div style="display: flex; align-items: center; gap: 10px; padding: 10px; border: 1px solid #eee; border-radius: 8px;">
        <img src="${item.image}" alt="${item.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;">
        <div style="flex: 1;">
          <h4 style="margin: 0; font-size: 14px; color: #333;">${item.name}</h4>
          <p style="margin: 0; font-size: 12px; color: #6b4b8a; font-weight: bold;">${item.price}</p>
        </div>
        <button onclick="novaCartUI.removeFromWishlist('${item.id}')" style="background: #e74c3c; color: white; border: none; border-radius: 4px; padding: 5px 10px; cursor: pointer; font-size: 12px;">Remove</button>
      </div>
    `,
      )
      .join("");
  }

  removeFromWishlist(id) {
    const wishlist = this.getWishlist().filter((item) => item.id !== id);
    this.saveWishlist(wishlist);
    this.updateWishlistCount();
    this.renderWishlistItems();
    this.showToast("Removed from wishlist", "info");
  }

  getWishlist() {
    const saved = localStorage.getItem(this.wishlistKey);
    return saved ? JSON.parse(saved) : [];
  }

  saveWishlist(wishlist) {
    localStorage.setItem(this.wishlistKey, JSON.stringify(wishlist));
  }

  updateWishlistCount() {
    const count = this.getWishlist().length;
    const badge = document.getElementById("wishlist-badge");
    const countEl = document.getElementById("wishlist-count");

    if (badge) badge.textContent = count;
    if (countEl) countEl.textContent = `(${count})`;
  }

  generateProductId(name) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  }

  // Search Functionality
  createSearchUI() {
    const searchContainer = document.createElement("div");
    searchContainer.id = "search-container";
    searchContainer.style.cssText = `
      position: relative;
      display: inline-block;
      margin-left: 20px;
    `;

    searchContainer.innerHTML = `
      <input type="text" id="search-input" placeholder="Search products..." style="
        padding: 8px 12px;
        border: 2px solid #ddd;
        border-radius: 25px;
        outline: none;
        width: 200px;
        transition: all 0.3s ease;
        font-size: 14px;
      ">
      <button id="search-btn" style="
        position: absolute;
        right: 5px;
        top: 5px;
        background: #6b4b8a;
        color: white;
        border: none;
        border-radius: 50%;
        width: 30px;
        height: 30px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
      ">🔍</button>
    `;

    const navbar = document.querySelector(".navbar");
    if (navbar) {
      navbar.appendChild(searchContainer);
      this.bindSearchEvents();
    }
  }

  bindSearchEvents() {
    const searchInput = document.getElementById("search-input");
    const searchBtn = document.getElementById("search-btn");

    if (!searchInput || !searchBtn) return;

    const performSearch = () => {
      const query = searchInput.value.toLowerCase().trim();
      if (!query) {
        this.showToast("Please enter a search term", "warning");
        return;
      }

      const products = document.querySelectorAll(".product-card");
      let found = false;

      products.forEach((product) => {
        const name =
          product.querySelector(".product-name")?.textContent.toLowerCase() ||
          "";
        const isVisible = name.includes(query);
        product.style.display = isVisible ? "block" : "none";
        if (isVisible) found = true;
      });

      if (found) {
        this.showToast(`Found products matching "${query}"`, "success");
      } else {
        this.showToast(`No products found for "${query}"`, "info");
      }
    };

    searchBtn.addEventListener("click", performSearch);
    searchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") performSearch();
    });
  }

  bindEvents() {
    // Close wishlist panel when clicking outside
    document.addEventListener("click", (e) => {
      const panel = document.getElementById("wishlist-panel");
      const toggle = document.getElementById("wishlist-toggle");

      if (
        panel &&
        toggle &&
        !panel.contains(e.target) &&
        !toggle.contains(e.target)
      ) {
        this.hideWishlistPanel();
      }
    });

    // Initialize wishlist count on page load
    this.updateWishlistCount();
  }
}

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  window.novaCartUI = new NovaCartUI();
}); //</content>
<parameter name="filePath">
  c:\Users\user\Desktop\NovaCart - Web Project -
  Slider-Carousel\JS\modern-ui-features.js
</parameter>;
