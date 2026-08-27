// SavdoHub - Qarz Daftari (Nasiya hisobi)

const Debts = {
  debtsList: [],
  currentFilter: "all",
  activeDebtId: null,

  async init() {
    await this.loadDebts();
    this.setupEvents();
  },

  async loadDebts() {
    this.debtsList = await API.getDebts();
    this.renderDebts();
    this.renderMetrics();
  },

  renderMetrics() {
    const totalActive = this.debtsList
      .filter(d => d.status === "active")
      .reduce((sum, d) => sum + d.remaining_debt, 0);

    const activeCount = this.debtsList.filter(d => d.status === "active").length;
    const paidCount = this.debtsList.filter(d => d.status === "paid").length;

    const totalEl = document.getElementById("debts-total-sum");
    const activeEl = document.getElementById("debts-active-count");
    const paidEl = document.getElementById("debts-paid-count");

    if (totalEl) totalEl.textContent = formatUZS(totalActive);
    if (activeEl) activeEl.textContent = `${activeCount} ta mijoz`;
    if (paidEl) paidEl.textContent = `${paidCount} ta to'langan`;
  },

  renderDebts(filter = this.currentFilter) {
    const grid = document.getElementById("debts-grid-container");
    if (!grid) return;

    let list = this.debtsList;
    if (filter === "active") {
      list = this.debtsList.filter(d => d.status === "active");
    } else if (filter === "paid") {
      list = this.debtsList.filter(d => d.status === "paid");
    }

    const searchInput = document.getElementById("debts-search-input");
    if (searchInput && searchInput.value) {
      const q = searchInput.value.toLowerCase();
      list = list.filter(d => 
        d.customer_name.toLowerCase().includes(q) || 
        d.customer_phone.includes(q)
      );
    }

    if (list.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align:center; padding:3rem; color:var(--text-dim); background:var(--bg-card); border-radius:var(--radius-lg); border:1px solid var(--border-glass);">
          <i class="fas fa-book-open" style="font-size:2.5rem; margin-bottom:0.8rem; opacity:0.4;"></i>
          <p>Qarz yozuvlari topilmadi</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = list.map(d => {
      const isPaid = d.status === "paid" || d.remaining_debt <= 0;
      return `
        <div class="debt-card" style="border-left: 4px solid ${isPaid ? '#10b981' : '#f59e0b'};">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <div>
              <h4 style="font-size:1.05rem; font-weight:700; color:var(--text-main); margin-bottom:2px;">${d.customer_name}</h4>
              <div style="font-size:0.82rem; color:var(--text-dim);"><i class="fas fa-phone-alt" style="font-size:0.75rem;"></i> ${d.customer_phone}</div>
            </div>
            <span class="debt-badge ${isPaid ? 'paid' : 'active'}">
              ${isPaid ? 'TO\'LANGAN' : 'QARZDOR'}
            </span>
          </div>

          <div style="background:rgba(255,255,255,0.02); padding:0.8rem; border-radius:var(--radius-sm); border:1px solid var(--border-glass);">
            <div style="display:flex; justify-content:space-between; font-size:0.85rem; margin-bottom:4px;">
              <span style="color:var(--text-muted);">Qolgan qarz:</span>
              <span style="font-size:1.1rem; font-weight:800; color:${isPaid ? '#10b981' : '#f59e0b'};">${formatUZS(d.remaining_debt)}</span>
            </div>
            <div style="display:flex; justify-content:space-between; font-size:0.78rem; color:var(--text-dim);">
              <span>Jami qarz: ${formatUZS(d.total_debt)}</span>
              <span>Muddat: <b>${d.due_date || 'Belgilanmagan'}</b></span>
            </div>
          </div>

          <div style="font-size:0.82rem; color:var(--text-muted);">
            <i class="fas fa-shopping-bag" style="font-size:0.75rem;"></i> <b>Tovar:</b> ${d.items_summary}
          </div>
          ${d.notes ? `<div style="font-size:0.78rem; color:var(--text-dim); font-style:italic;">"${d.notes}"</div>` : ''}

          <div class="debt-actions">
            ${!isPaid ? `
              <button class="btn-debt-action pay" onclick="Debts.openPayModal('${d.id}', ${d.remaining_debt}, '${d.customer_name}')">
                <i class="fas fa-hand-holding-usd"></i> To'lov olish
              </button>
              <button class="btn-debt-action sms" onclick="Debts.sendReminder('${d.id}')">
                <i class="fas fa-paper-plane"></i> SMS Eslatma
              </button>
            ` : `
              <div style="font-size:0.78rem; color:#10b981; text-align:center; width:100%; padding:4px;">
                <i class="fas fa-check-circle"></i> Hisob to'liq yopilgan
              </div>
            `}
          </div>
        </div>
      `;
    }).join('');
  },

  openNewDebtModal() {
    const modal = document.getElementById("new-debt-modal");
    if (modal) modal.classList.add("active");
  },

  closeNewDebtModal() {
    const modal = document.getElementById("new-debt-modal");
    if (modal) modal.classList.remove("active");
  },

  async submitNewDebt() {
    const name = document.getElementById("new-debt-name")?.value;
    const phone = document.getElementById("new-debt-phone")?.value;
    const amount = parseFloat(document.getElementById("new-debt-amount")?.value);
    const items = document.getElementById("new-debt-items")?.value;
    const dueDate = document.getElementById("new-debt-duedate")?.value;
    const notes = document.getElementById("new-debt-notes")?.value || "";

    if (!name || !phone || !amount || !items || !dueDate) {
      showToast("Ogohlantirish", "Iltimos, barcha majburiy maydonlarni to'ldiring!", "warning");
      return;
    }

    try {
      await API.createDebt({
        customer_name: name,
        customer_phone: phone,
        total_debt: amount,
        items_summary: items,
        due_date: dueDate,
        notes: notes
      });

      this.closeNewDebtModal();
      showToast("Qarz yozildi", `${name} uchun ${formatUZS(amount)} qarz qayd etildi`);
      await this.loadDebts();
      Analytics.loadData();
    } catch (e) {
      console.error(e);
      showToast("Xatolik", "Qarzni saqlashda xatolik yuz berdi");
    }
  },

  openPayModal(debtId, remainingDebt, customerName) {
    this.activeDebtId = debtId;
    const modal = document.getElementById("pay-debt-modal");
    const nameEl = document.getElementById("pay-debt-customer-name");
    const amountInput = document.getElementById("pay-debt-amount-input");

    if (nameEl) nameEl.textContent = customerName;
    if (amountInput) {
      amountInput.value = remainingDebt;
      amountInput.max = remainingDebt;
    }

    if (modal) modal.classList.add("active");
  },

  closePayModal() {
    const modal = document.getElementById("pay-debt-modal");
    if (modal) modal.classList.remove("active");
  },

  async submitDebtPayment() {
    if (!this.activeDebtId) return;

    const amountInput = document.getElementById("pay-debt-amount-input");
    const typeSelect = document.getElementById("pay-debt-type-select");
    const amount = parseFloat(amountInput ? amountInput.value : 0);
    const type = typeSelect ? typeSelect.value : "naqd";

    if (!amount || amount <= 0) {
      showToast("Ogohlantirish", "To'lov summasini to'g'ri kiriting", "warning");
      return;
    }

    try {
      await API.payDebt(this.activeDebtId, amount, type, "Qarz to'lovi");
      this.closePayModal();
      showToast("To'lov qabul qilindi", `${formatUZS(amount)} qarz hisobidan yechildi`);
      await this.loadDebts();
      Analytics.loadData();
    } catch (e) {
      console.error(e);
      showToast("Xatolik", "To'lovni amalga oshirishda xatolik yuz berdi");
    }
  },

  async sendReminder(debtId) {
    try {
      const res = await API.sendDebtReminder(debtId);
      showToast(
        "SMS / Telegram Eslatma yuborildi!",
        `${res.customer_name} (${res.recipient}) ga eslatma yuborildi.`
      );
    } catch (e) {
      console.error(e);
      showToast("Xatolik", "SMS yuborishda xatolik yuz berdi");
    }
  },

  setupEvents() {
    const filterChips = document.querySelectorAll(".debt-filter-chip");
    filterChips.forEach(chip => {
      chip.addEventListener("click", () => {
        filterChips.forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        this.currentFilter = chip.dataset.filter;
        this.renderDebts(this.currentFilter);
      });
    });

    const searchInput = document.getElementById("debts-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        this.renderDebts(this.currentFilter);
      });
    }
  }
};
