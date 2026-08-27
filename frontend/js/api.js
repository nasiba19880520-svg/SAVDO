// SavdoHub - Backend REST API Client
const API_BASE = window.location.origin;

const API = {
  // --- Mahsulotlar ---
  async getProducts(category = "", search = "") {
    try {
      const params = new URLSearchParams();
      if (category && category !== "Barchasi") params.append("category", category);
      if (search) params.append("search", search);
      const res = await fetch(`${API_BASE}/api/products?${params.toString()}`);
      return await res.json();
    } catch (e) {
      console.error("Mahsulotlarni olishda xatolik:", e);
      return [];
    }
  },

  async getCategories() {
    try {
      const res = await fetch(`${API_BASE}/api/products/categories`);
      return await res.json();
    } catch (e) {
      return ["Barchasi", "Oziq-ovqat", "Maishiy texnika", "Elektronika", "Kiyim-kechak", "Idish-tovoq"];
    }
  },

  async createProduct(productData) {
    const res = await fetch(`${API_BASE}/api/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(productData)
    });
    return await res.json();
  },

  async deleteProduct(productId) {
    const res = await fetch(`${API_BASE}/api/products/${productId}`, {
      method: "DELETE"
    });
    return await res.json();
  },

  // --- Buyurtmalar (E-Commerce) ---
  async createOrder(orderData) {
    const res = await fetch(`${API_BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderData)
    });
    return await res.json();
  },

  async getOrders() {
    try {
      const res = await fetch(`${API_BASE}/api/orders`);
      return await res.json();
    } catch (e) {
      return [];
    }
  },

  // --- Kassa va POS ---
  async posCheckout(posData) {
    const res = await fetch(`${API_BASE}/api/pos/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(posData)
    });
    return await res.json();
  },

  async getPosSales() {
    try {
      const res = await fetch(`${API_BASE}/api/pos/sales`);
      return await res.json();
    } catch (e) {
      return [];
    }
  },

  // --- Qarz Daftari ---
  async getDebts(status = "", search = "") {
    try {
      const params = new URLSearchParams();
      if (status && status !== "barchasi") params.append("status", status);
      if (search) params.append("search", search);
      const res = await fetch(`${API_BASE}/api/debts?${params.toString()}`);
      return await res.json();
    } catch (e) {
      return [];
    }
  },

  async createDebt(debtData) {
    const res = await fetch(`${API_BASE}/api/debts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(debtData)
    });
    return await res.json();
  },

  async payDebt(debtId, amount, paymentType = "naqd", note = "") {
    const res = await fetch(`${API_BASE}/api/debts/${debtId}/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount, payment_type: paymentType, note })
    });
    return await res.json();
  },

  async sendDebtReminder(debtId) {
    const res = await fetch(`${API_BASE}/api/debts/${debtId}/send-reminder`, {
      method: "POST"
    });
    return await res.json();
  },

  // --- To'lov Simulyatori ---
  async simulatePayment(provider, phoneOrCard, amount, orderId = null) {
    const res = await fetch(`${API_BASE}/api/payments/simulate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider,
        phone_or_card: phoneOrCard,
        amount,
        order_id: orderId
      })
    });
    return await res.json();
  },

  // --- Analitika ---
  async getAnalyticsSummary() {
    try {
      const res = await fetch(`${API_BASE}/api/analytics/summary`);
      return await res.json();
    } catch (e) {
      return null;
    }
  }
};
