// SavdoHub - Main Application Script

// O'zbekiston so'mini formatlash yordamchisi
function formatUZS(amount) {
  if (amount === undefined || amount === null) return "0 so'm";
  return Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
}

// Toast xabarnoma ko'rsatish
function showToast(title, msg, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "toast";

  const iconClass = type === "warning" ? "fa-exclamation-triangle" : (type === "error" ? "fa-times-circle" : "fa-check-circle");
  const iconColor = type === "warning" ? "#f59e0b" : (type === "error" ? "#f43f5e" : "#10b981");

  toast.innerHTML = `
    <i class="fas ${iconClass} toast-icon" style="color: ${iconColor};"></i>
    <div>
      <div class="toast-title">${title}</div>
      <div class="toast-msg">${msg}</div>
    </div>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(50px)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Asosiy Ilova Boshqaruvi
const App = {
  activeTab: "store",
  products: [],
  cart: [],
  selectedCategory: "Barchasi",
  selectedPaymentMethod: "click",

  async init() {
    this.setupTabs();
    this.setupCartDrawer();
    this.setupCheckoutModal();
    this.setupInventoryModal();
    
    await this.loadStoreData();
  },

  setupTabs() {
    const tabs = document.querySelectorAll(".nav-tab");
    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        const targetView = tab.dataset.view;
        this.switchView(targetView);
      });
    });
  },

  switchView(viewName) {
    this.activeTab = viewName;

    // Nav tabs styling
    document.querySelectorAll(".nav-tab").forEach(t => {
      t.classList.toggle("active", t.dataset.view === viewName);
    });

    // View sections
    document.querySelectorAll(".view-section").forEach(sec => {
      sec.classList.remove("active");
    });

    const targetSection = document.getElementById(`view-${viewName}`);
    if (targetSection) {
      targetSection.classList.add("active");
    }

    // Har bir bo'limga o'tganda kerakli modullarni yuklash
    if (viewName === "pos") {
      POS.init();
    } else if (viewName === "debts") {
      Debts.init();
    } else if (viewName === "inventory") {
      this.renderInventoryTable();
    } else if (viewName === "analytics") {
      Analytics.init();
    } else if (viewName === "store") {
      this.loadStoreData();
    }
  },

  // --- E-Do'kon Mantiqi ---
  async loadStoreData() {
    const [products, categories] = await Promise.all([
      API.getProducts(this.selectedCategory),
      API.getCategories()
    ]);
    this.products = products;
    this.renderCategories(categories);
    this.renderProducts(products);
    this.setupSearch();
  },

  renderCategories(categories) {
    const container = document.getElementById("categories-container");
    if (!container) return;

    container.innerHTML = categories.map(cat => `
      <button class="category-chip ${cat === this.selectedCategory ? 'active' : ''}" onclick="App.selectCategory('${cat}')">
        ${cat}
      </button>
    `).join('');
  },

  async selectCategory(category) {
    this.selectedCategory = category;
    document.querySelectorAll(".category-chip").forEach(chip => {
      chip.classList.toggle("active", chip.textContent.trim() === category);
    });
    this.products = await API.getProducts(category);
    this.renderProducts(this.products);
  },

  setupSearch() {
    const searchInput = document.getElementById("store-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = this.products.filter(p => 
          p.title.toLowerCase().includes(query) || 
          p.category.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
        );
        this.renderProducts(filtered);
      });
    }
  },

  renderProducts(list) {
    const grid = document.getElementById("store-products-grid");
    if (!grid) return;

    if (!list || list.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align:center; padding:4rem 1rem; color:var(--text-dim);">
          <i class="fas fa-box-open" style="font-size:3rem; margin-bottom:1rem; opacity:0.4;"></i>
          <p style="font-size:1.1rem;">Ushbu bo'limda mahsulotlar topilmadi</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = list.map(p => {
      const hasDiscount = p.discount_percent > 0;
      const originalPrice = hasDiscount ? p.price / (1 - p.discount_percent / 100) : p.price;
      const isLowStock = p.stock <= 10;

      return `
        <div class="product-card">
          <div class="product-img-wrap">
            <img src="${p.image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500'}" class="product-img" alt="${p.title}">
            ${hasDiscount ? `<span class="product-badge-discount">-${p.discount_percent}% Chegirma</span>` : ''}
            <span class="product-badge-category">${p.category}</span>
          </div>
          <div class="product-info">
            <h3 class="product-title">${p.title}</h3>
            <p class="product-desc">${p.description || "O'zbekiston sifati kafolatlangan mahsulot."}</p>
            <div class="product-meta">
              <div class="product-price-box">
                <span class="current-price">${formatUZS(p.price)}</span>
                ${hasDiscount ? `<span class="old-price">${formatUZS(originalPrice)}</span>` : ''}
                <span class="stock-tag ${isLowStock ? 'low' : ''}">
                  <i class="fas fa-warehouse" style="font-size:0.7rem;"></i> Qoldiq: ${p.stock} ${p.unit}
                </span>
              </div>
              <button class="btn-add-cart" title="Savatga qo'shish" onclick="App.addToCart('${p.id}')">
                <i class="fas fa-cart-plus"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  // --- Savatcha (Cart Drawer) ---
  addToCart(productId) {
    const prod = this.products.find(p => p.id === productId);
    if (!prod) return;

    if (prod.stock <= 0) {
      showToast("Xarid imkonsiz", "Mahsulot omborda tugagan", "warning");
      return;
    }

    const existing = this.cart.find(i => i.product_id === productId);
    if (existing) {
      if (existing.quantity >= prod.stock) {
        showToast("Diqqat", "Ombordagi bor miqdor savatga qo'shilgan");
        return;
      }
      existing.quantity += 1;
      existing.total = existing.quantity * existing.price;
    } else {
      this.cart.push({
        product_id: prod.id,
        title: prod.title,
        price: prod.price,
        quantity: 1,
        total: prod.price,
        image_url: prod.image_url,
        unit: prod.unit
      });
    }

    this.updateCartUI();
    showToast("Savatga qo'shildi", `${prod.title} xarid savatchasiga kiritildi`);
  },

  updateCartQty(productId, delta) {
    const idx = this.cart.findIndex(i => i.product_id === productId);
    if (idx === -1) return;

    const item = this.cart[idx];
    const prod = this.products.find(p => p.id === productId);

    item.quantity += delta;
    if (item.quantity <= 0) {
      this.cart.splice(idx, 1);
    } else {
      if (prod && item.quantity > prod.stock) {
        item.quantity = prod.stock;
        showToast("Diqqat", "Maksimal qoldiq tanlandi");
      }
      item.total = item.quantity * item.price;
    }

    this.updateCartUI();
  },

  updateCartUI() {
    const badge = document.getElementById("cart-badge-count");
    const count = this.cart.reduce((a, b) => a + b.quantity, 0);
    if (badge) badge.textContent = count;

    const list = document.getElementById("cart-drawer-items");
    const subtotalEl = document.getElementById("cart-subtotal");
    const deliveryEl = document.getElementById("cart-delivery-cost");
    const totalEl = document.getElementById("cart-grand-total");

    if (!list) return;

    if (this.cart.length === 0) {
      list.innerHTML = `
        <div style="text-align:center; padding:3rem 1rem; color:var(--text-dim);">
          <i class="fas fa-shopping-basket" style="font-size:3rem; margin-bottom:1rem; opacity:0.3;"></i>
          <p>Savatchangiz bo'sh</p>
        </div>
      `;
      if (subtotalEl) subtotalEl.textContent = "0 so'm";
      if (deliveryEl) deliveryEl.textContent = "0 so'm";
      if (totalEl) totalEl.textContent = "0 so'm";
      return;
    }

    const subtotal = this.cart.reduce((acc, i) => acc + i.total, 0);
    const delivery = subtotal > 300000 ? 0 : 25000; // 300k dan oshsa tekin yetkazish
    const total = subtotal + delivery;

    list.innerHTML = this.cart.map(item => `
      <div class="cart-item">
        <img src="${item.image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100'}" style="width:50px; height:50px; border-radius:6px; object-fit:cover;">
        <div class="cart-item-info">
          <div class="cart-item-title">${item.title}</div>
          <div class="cart-item-price">${formatUZS(item.price)}</div>
        </div>
        <div class="cart-item-qty-control">
          <button class="qty-btn" onclick="App.updateCartQty('${item.product_id}', -1)">-</button>
          <span class="qty-val">${item.quantity}</span>
          <button class="qty-btn" onclick="App.updateCartQty('${item.product_id}', 1)">+</button>
        </div>
      </div>
    `).join('');

    if (subtotalEl) subtotalEl.textContent = formatUZS(subtotal);
    if (deliveryEl) deliveryEl.textContent = delivery === 0 ? "Tekin (Bepul)" : formatUZS(delivery);
    if (totalEl) totalEl.textContent = formatUZS(total);
  },

  setupCartDrawer() {
    const openBtn = document.getElementById("btn-open-cart");
    const closeBtn = document.getElementById("btn-close-cart");
    const drawer = document.getElementById("cart-drawer");

    if (openBtn && drawer) {
      openBtn.addEventListener("click", () => drawer.classList.add("active"));
    }
    if (closeBtn && drawer) {
      closeBtn.addEventListener("click", () => drawer.classList.remove("active"));
    }
  },

  // --- Buyurtma Rasmiylashtirish (Checkout) ---
  setupCheckoutModal() {
    const checkoutBtn = document.getElementById("btn-go-checkout");
    const modal = document.getElementById("checkout-modal");
    const closeBtn = document.getElementById("btn-close-checkout");

    if (checkoutBtn && modal) {
      checkoutBtn.addEventListener("click", () => {
        if (this.cart.length === 0) {
          showToast("Savatcha bo'sh", "Iltimos, avval tovar tanlang", "warning");
          return;
        }
        document.getElementById("cart-drawer")?.classList.remove("active");
        modal.classList.add("active");
      });
    }

    if (closeBtn && modal) {
      closeBtn.addEventListener("click", () => modal.classList.remove("active"));
    }

    // To'lov turi tanlash
    document.querySelectorAll(".payment-method-card").forEach(card => {
      card.addEventListener("click", () => {
        document.querySelectorAll(".payment-method-card").forEach(c => c.classList.remove("selected"));
        card.classList.add("selected");
        this.selectedPaymentMethod = card.dataset.method;
      });
    });
  },

  async submitCheckout() {
    const name = document.getElementById("checkout-name")?.value;
    const phone = document.getElementById("checkout-phone")?.value;
    const region = document.getElementById("checkout-region")?.value;
    const address = document.getElementById("checkout-address")?.value;
    const notes = document.getElementById("checkout-notes")?.value || "";

    if (!name || !phone || !address) {
      showToast("Diqqat", "Ismingiz, telefoningiz va manzilingizni kiriting", "warning");
      return;
    }

    const subtotal = this.cart.reduce((acc, i) => acc + i.total, 0);
    const delivery = subtotal > 300000 ? 0 : 25000;
    const grandTotal = subtotal + delivery;

    // Online to'lov simulyatsiyasi (Click, Payme, Uzum)
    if (["click", "payme", "uzum"].includes(this.selectedPaymentMethod)) {
      Payments.openPaymentModal(this.selectedPaymentMethod, grandTotal, "E-Do'kon Xaridi", async (tx) => {
        await this.finishOrder(name, phone, region, address, notes, grandTotal);
      });
      return;
    }

    // Naqd to'lov
    await this.finishOrder(name, phone, region, address, notes, grandTotal);
  },

  async finishOrder(name, phone, region, address, notes, grandTotal) {
    try {
      const order = await API.createOrder({
        customer_name: name,
        customer_phone: phone,
        delivery_region: region,
        delivery_address: address,
        items: this.cart,
        payment_method: this.selectedPaymentMethod,
        notes: notes
      });

      document.getElementById("checkout-modal")?.classList.remove("active");
      this.cart = [];
      this.updateCartUI();
      await this.loadStoreData();

      // Muvaffaqiyat modali
      const successModal = document.getElementById("order-success-modal");
      const orderNumEl = document.getElementById("success-order-number");
      if (orderNumEl) orderNumEl.textContent = order.order_number;
      if (successModal) successModal.classList.add("active");

      showToast("Buyurtma qabul qilindi!", `Buyurtma raqami: ${order.order_number}`);
    } catch (e) {
      console.error(e);
      showToast("Xatolik", "Buyurtmani rasmiylashtirishda xatolik yuz berdi");
    }
  },

  // --- Omborxona (Inventory Management) ---
  async renderInventoryTable() {
    const tbody = document.getElementById("inventory-table-body");
    if (!tbody) return;

    this.products = await API.getProducts();

    tbody.innerHTML = this.products.map(p => `
      <tr>
        <td>
          <div style="display:flex; align-items:center; gap:0.8rem;">
            <img src="${p.image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=80'}" style="width:40px; height:40px; border-radius:6px; object-fit:cover;">
            <div>
              <div style="font-weight:700;">${p.title}</div>
              <div style="font-size:0.75rem; color:var(--text-dim);">Shtrix-kod: ${p.barcode || "Mavjud emas"}</div>
            </div>
          </div>
        </td>
        <td><span class="product-badge-category" style="position:static;">${p.category}</span></td>
        <td style="font-weight:700; color:var(--primary);">${formatUZS(p.price)}</td>
        <td style="color:var(--text-muted);">${formatUZS(p.cost_price)}</td>
        <td>
          <span style="font-weight:800; color:${p.stock <= 10 ? '#f43f5e' : '#38bdf8'};">
            ${p.stock} ${p.unit}
          </span>
        </td>
        <td>
          <button style="background:transparent; border:none; color:var(--accent-rose); cursor:pointer; font-size:1rem;" onclick="App.deleteInventoryProduct('${p.id}')" title="O'chirish">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>
    `).join('');
  },

  setupInventoryModal() {
    const addBtn = document.getElementById("btn-add-inventory");
    const modal = document.getElementById("new-product-modal");
    const closeBtn = document.getElementById("btn-close-new-product");

    if (addBtn && modal) {
      addBtn.addEventListener("click", () => modal.classList.add("active"));
    }
    if (closeBtn && modal) {
      closeBtn.addEventListener("click", () => modal.classList.remove("active"));
    }
  },

  async submitNewProduct() {
    const title = document.getElementById("new-prod-title")?.value;
    const category = document.getElementById("new-prod-category")?.value;
    const price = parseFloat(document.getElementById("new-prod-price")?.value);
    const costPrice = parseFloat(document.getElementById("new-prod-cost-price")?.value) || (price * 0.75);
    const stock = parseInt(document.getElementById("new-prod-stock")?.value);
    const unit = document.getElementById("new-prod-unit")?.value || "dona";
    const barcode = document.getElementById("new-prod-barcode")?.value || "";
    const imgUrl = document.getElementById("new-prod-img")?.value || "";
    const desc = document.getElementById("new-prod-desc")?.value || "";

    if (!title || !category || isNaN(price) || isNaN(stock)) {
      showToast("Ogohlantirish", "Iltimos, mahsulot nomi, narxi va qoldig'ini kiriting!", "warning");
      return;
    }

    try {
      await API.createProduct({
        title,
        category,
        price,
        cost_price: costPrice,
        stock,
        unit,
        barcode,
        image_url: imgUrl,
        description: desc
      });

      document.getElementById("new-product-modal")?.classList.remove("active");
      showToast("Yangi tovar qo'shildi", `${title} omborxonaga muvaffaqiyatli kiritildi`);
      await this.renderInventoryTable();
    } catch (e) {
      console.error(e);
      showToast("Xatolik", "Mahsulotni qo'shishda xatolik yuz berdi");
    }
  },

  async deleteInventoryProduct(productId) {
    if (!confirm("Haqiqatdan ham ushbu mahsulotni o'chirmoqchimisiz?")) return;

    try {
      await API.deleteProduct(productId);
      showToast("Mahsulot o'chirildi", "Tovar ro'yxatdan muvaffaqiyatli olib tashlandi");
      await this.renderInventoryTable();
    } catch (e) {
      console.error(e);
      showToast("Xatolik", "O'chirishda xatolik");
    }
  }
};

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
