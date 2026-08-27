// SavdoHub - POS Terminal & Thermal Receipt Engine

const POS = {
  products: [],
  cart: [],
  discountAmount: 0,
  cashierName: "Anvar Kassir (Kassa #1)",

  async init() {
    await this.loadProducts();
    this.renderCatalog();
    this.renderBill();
    this.setupEventListeners();
  },

  async loadProducts() {
    this.products = await API.getProducts();
  },

  renderCatalog(filter = "") {
    const grid = document.getElementById("pos-products-grid");
    if (!grid) return;

    let filtered = this.products;
    if (filter) {
      const f = filter.toLowerCase();
      filtered = this.products.filter(p => 
        p.title.toLowerCase().includes(f) || 
        (p.barcode && p.barcode.includes(f)) ||
        p.category.toLowerCase().includes(f)
      );
    }

    if (filtered.length === 0) {
      grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-dim); padding: 2rem;">Tovar topilmadi</div>`;
      return;
    }

    grid.innerHTML = filtered.map(p => `
      <div class="pos-item-card" onclick="POS.addToBill('${p.id}')">
        <img src="${p.image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300'}" class="pos-item-img" alt="${p.title}">
        <div class="pos-item-name">${p.title}</div>
        <div class="pos-item-stock">Qoldiq: <b>${p.stock} ${p.unit}</b></div>
        <div class="pos-item-price">${formatUZS(p.price)}</div>
      </div>
    `).join('');
  },

  addToBill(productId) {
    const prod = this.products.find(p => p.id === productId);
    if (!prod) return;

    if (prod.stock <= 0) {
      showToast("Ogohlantirish", "Ushbu mahsulot omborda qolmagan!", "warning");
      return;
    }

    const existing = this.cart.find(item => item.product_id === productId);
    if (existing) {
      if (existing.quantity >= prod.stock) {
        showToast("Diqqat", "Ombordagi qoldiqdan ko'p qo'shib bo'lmaydi");
        return;
      }
      existing.quantity += 1;
      existing.total = existing.quantity * existing.price;
    } else {
      this.cart.push({
        product_id: prod.id,
        title: prod.title,
        price: prod.price,
        cost_price: prod.cost_price,
        quantity: 1,
        total: prod.price,
        unit: prod.unit
      });
    }

    this.renderBill();
  },

  updateQuantity(productId, delta) {
    const itemIndex = this.cart.findIndex(i => i.product_id === productId);
    if (itemIndex === -1) return;

    const item = this.cart[itemIndex];
    const prod = this.products.find(p => p.id === productId);

    item.quantity += delta;
    if (item.quantity <= 0) {
      this.cart.splice(itemIndex, 1);
    } else {
      if (prod && item.quantity > prod.stock) {
        item.quantity = prod.stock;
        showToast("Diqqat", "Ombordagi maksimal qoldiq tanlandi");
      }
      item.total = item.quantity * item.price;
    }

    this.renderBill();
  },

  renderBill() {
    const container = document.getElementById("pos-bill-items");
    const subtotalEl = document.getElementById("pos-subtotal");
    const totalEl = document.getElementById("pos-total");
    const countEl = document.getElementById("pos-items-count");
    if (!container) return;

    if (this.cart.length === 0) {
      container.innerHTML = `
        <div style="text-align:center; padding: 2.5rem 1rem; color: var(--text-dim);">
          <i class="fas fa-barcode" style="font-size: 2.5rem; margin-bottom: 0.8rem; opacity: 0.4;"></i>
          <p>Kassaga mahsulot tanlang yoki shtrix-kodni kiriting</p>
        </div>
      `;
      if (subtotalEl) subtotalEl.textContent = "0 so'm";
      if (totalEl) totalEl.textContent = "0 so'm";
      if (countEl) countEl.textContent = "0 ta tovar";
      return;
    }

    const subtotal = this.cart.reduce((acc, i) => acc + i.total, 0);
    const discountInput = document.getElementById("pos-discount-input");
    const discountVal = discountInput ? parseFloat(discountInput.value) || 0 : 0;
    this.discountAmount = discountVal;

    const total = Math.max(0, subtotal - this.discountAmount);

    container.innerHTML = this.cart.map(item => `
      <div class="pos-bill-row">
        <div>
          <div class="pos-bill-row-title">${item.title}</div>
          <div style="font-size: 0.75rem; color: var(--text-dim);">${formatUZS(item.price)} x ${item.quantity} ${item.unit || 'dona'}</div>
        </div>
        <div style="display: flex; align-items: center; gap: 0.6rem;">
          <div class="cart-item-qty-control">
            <button class="qty-btn" onclick="POS.updateQuantity('${item.product_id}', -1)">-</button>
            <span class="qty-val">${item.quantity}</span>
            <button class="qty-btn" onclick="POS.updateQuantity('${item.product_id}', 1)">+</button>
          </div>
          <div class="pos-bill-row-price">${formatUZS(item.total)}</div>
        </div>
      </div>
    `).join('');

    const totalQty = this.cart.reduce((a, b) => a + b.quantity, 0);
    if (countEl) countEl.textContent = `${totalQty} ta tovar`;
    if (subtotalEl) subtotalEl.textContent = formatUZS(subtotal);
    if (totalEl) totalEl.textContent = formatUZS(total);
  },

  clearBill() {
    this.cart = [];
    const discountInput = document.getElementById("pos-discount-input");
    if (discountInput) discountInput.value = "";
    this.discountAmount = 0;
    this.renderBill();
  },

  async processSale(paymentType) {
    if (this.cart.length === 0) {
      showToast("Ogohlantirish", "Savatcha bo'sh!", "warning");
      return;
    }

    const subtotal = this.cart.reduce((acc, i) => acc + i.total, 0);
    const total = Math.max(0, subtotal - this.discountAmount);

    let customerName = document.getElementById("pos-customer-name")?.value || "";
    let customerPhone = document.getElementById("pos-customer-phone")?.value || "";

    // Agar qarzga sotilayotgan bo'lsa, mijoz ma'lumotlarini tekshirish
    if (paymentType === "qarz") {
      if (!customerName.trim() || !customerPhone.trim()) {
        showToast("Diqqat", "Nasiyaga berish uchun mijoz ismi va telefonini kiriting!", "warning");
        document.getElementById("pos-customer-name")?.focus();
        return;
      }
    }

    // Online to'lov simulyatsiyasi (Click, Payme, Uzum)
    if (paymentType === "karta_click") {
      Payments.openPaymentModal("click", total, "Kassa Savdosi", (tx) => {
        this.finishCheckout(paymentType, total, subtotal, customerName, customerPhone);
      });
      return;
    } else if (paymentType === "karta_payme") {
      Payments.openPaymentModal("payme", total, "Kassa Savdosi", (tx) => {
        this.finishCheckout(paymentType, total, subtotal, customerName, customerPhone);
      });
      return;
    } else if (paymentType === "karta_uzum") {
      Payments.openPaymentModal("uzum", total, "Kassa Savdosi", (tx) => {
        this.finishCheckout(paymentType, total, subtotal, customerName, customerPhone);
      });
      return;
    }

    // Naqd yoki Qarz
    await this.finishCheckout(paymentType, total, subtotal, customerName, customerPhone);
  },

  async finishCheckout(paymentType, total, subtotal, customerName, customerPhone) {
    const salePayload = {
      items: this.cart,
      discount_amount: this.discountAmount,
      payment_type: paymentType,
      cashier_name: this.cashierName,
      customer_name: customerName || (paymentType === "naqd" ? "Mijoz (Naqd)" : "Mijoz"),
      customer_phone: customerPhone || "",
      due_date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0] // 14 kundan keyin
    };

    try {
      const receipt = await API.posCheckout(salePayload);
      
      showToast("Savdo yakunlandi", `Chek raqami: ${receipt.receipt_number}`);
      
      // Chekni ko'rsatish
      this.showReceiptModal(receipt);

      // Kassani tozalash va mahsulotlarni yangilash
      this.clearBill();
      await this.loadProducts();
      this.renderCatalog();

      // Qarz yoki analitika yangilanishi
      if (paymentType === "qarz") {
        Debts.loadDebts();
      }
      Analytics.loadData();
    } catch (e) {
      console.error(e);
      showToast("Xatolik", "Kassa operatsiyasida xatolik yuz berdi");
    }
  },

  showReceiptModal(receipt) {
    const modal = document.getElementById("receipt-modal");
    const container = document.getElementById("thermal-receipt-content");
    if (!modal || !container) return;

    const payNames = {
      "naqd": "NAQD PUL",
      "karta_click": "CLICK EVOLUTION",
      "karta_payme": "PAYME",
      "karta_uzum": "UZUM PAY",
      "qarz": "NASIYA (QARZ DAFTARI)"
    };

    container.innerHTML = `
      <div class="thermal-receipt">
        <div class="receipt-header">
          <div class="receipt-store-name">"SAVDOHUB" SUPERMARKET</div>
          <div>O'zbekiston, Toshkent sh.</div>
          <div>STIR (INN): 308942110</div>
          <div>Tel: +998 71 200 00 00</div>
          <div style="margin-top: 5px; font-weight: bold;">SAVDO CHEKI #${receipt.receipt_number}</div>
          <div style="font-size: 0.75rem;">Sana: ${new Date(receipt.timestamp).toLocaleString('uz-UZ')}</div>
          <div style="font-size: 0.75rem;">Kassir: ${receipt.cashier_name}</div>
        </div>

        <table class="receipt-items-table">
          <thead>
            <tr style="border-bottom: 1px dashed #000; text-align: left;">
              <th>Nomi</th>
              <th>Miqdor</th>
              <th style="text-align: right;">Jami</th>
            </tr>
          </thead>
          <tbody>
            ${receipt.items.map(it => `
              <tr>
                <td>${it.title}</td>
                <td>${it.quantity} x ${formatUZS(it.price)}</td>
                <td style="text-align: right;">${formatUZS(it.total)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div>
          <div style="display:flex; justify-content:space-between; font-size:0.85rem;">
            <span>Oraliq summa:</span>
            <span>${formatUZS(receipt.subtotal)}</span>
          </div>
          ${receipt.discount_amount > 0 ? `
            <div style="display:flex; justify-content:space-between; font-size:0.85rem; color:#dc2626;">
              <span>Chegirma:</span>
              <span>-${formatUZS(receipt.discount_amount)}</span>
            </div>
          ` : ''}
          <div class="receipt-total-row">
            <span>JAMI TO'LOV:</span>
            <span>${formatUZS(receipt.total_amount)}</span>
          </div>
          <div style="margin-top: 5px; font-size:0.82rem; font-weight:bold;">
            To'lov turi: ${payNames[receipt.payment_type] || receipt.payment_type.toUpperCase()}
          </div>
          ${receipt.customer_name ? `
            <div style="font-size:0.75rem; color:#444;">Mijoz: ${receipt.customer_name} (${receipt.customer_phone || ''})</div>
          ` : ''}
        </div>

        <div class="receipt-footer">
          <div style="font-weight: bold; margin-bottom: 4px;">XARIDINGIZ UCHUN TASHAKKUR!</div>
          <div>SavdoHub avtomatlashtirilgan chakana savdo tizimi</div>
          <div style="margin-top: 6px; font-size: 0.7rem;">QR-kod orqali chekni tekshirish:</div>
          <div style="font-family: monospace; font-size: 0.8rem; background: #eee; padding: 4px; display:inline-block; margin-top:3px;">
            [ QR: ${receipt.receipt_number} ]
          </div>
        </div>
      </div>
    `;

    modal.classList.add("active");
  },

  setupEventListeners() {
    const searchInput = document.getElementById("pos-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.renderCatalog(e.target.value);
      });
    }

    const discountInput = document.getElementById("pos-discount-input");
    if (discountInput) {
      discountInput.addEventListener("input", () => {
        this.renderBill();
      });
    }
  }
};
