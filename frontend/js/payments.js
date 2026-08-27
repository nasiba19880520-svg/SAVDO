// SavdoHub - Uzbekistan Payment Gateways Simulator (Click, Payme, Uzum)

const Payments = {
  activeCallback: null,
  currentAmount: 0,
  currentProvider: 'click',

  openPaymentModal(provider, amount, title, callback) {
    this.currentProvider = provider;
    this.currentAmount = amount;
    this.activeCallback = callback;

    const modal = document.getElementById('payment-simulator-modal');
    if (!modal) return;

    const providerTitle = document.getElementById('pay-modal-provider-title');
    const amountEl = document.getElementById('pay-modal-amount');
    const badgeEl = document.getElementById('pay-modal-badge');
    const inputLabel = document.getElementById('pay-modal-input-label');
    const accountInput = document.getElementById('pay-modal-account-input');

    if (providerTitle) providerTitle.textContent = provider.toUpperCase() + ' orqali to\'lov';
    if (amountEl) amountEl.textContent = formatUZS(amount);

    if (badgeEl) {
      badgeEl.className = 'payment-icon pay-' + provider;
      badgeEl.textContent = provider.charAt(0).toUpperCase();
    }

    if (inputLabel && accountInput) {
      if (provider === 'click' || provider === 'uzum') {
        inputLabel.textContent = 'Telefon raqamingiz yoki Karta (Click/Uzum):';
        accountInput.placeholder = '+998 90 123 45 67';
        accountInput.value = '+998 90 123 45 67';
      } else if (provider === 'payme') {
        inputLabel.textContent = 'Payme Karta raqami:';
        accountInput.placeholder = '8600 **** **** 1234';
        accountInput.value = '8600 1234 5678 9012';
      } else {
        inputLabel.textContent = 'Kassaga to\'langan naqd summa:';
        accountInput.placeholder = formatUZS(amount);
        accountInput.value = amount;
      }
    }

    // Reset OTP step if exists
    const otpSection = document.getElementById('pay-otp-section');
    if (otpSection) otpSection.style.display = 'none';
    const mainSection = document.getElementById('pay-main-section');
    if (mainSection) mainSection.style.display = 'block';

    modal.classList.add('active');
  },

  async confirmPayment() {
    const accountInput = document.getElementById('pay-modal-account-input');
    const val = accountInput ? accountInput.value : '+998 90 123 45 67';

    // Show simulated loader
    const btn = document.getElementById('btn-confirm-pay');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> To\'lov tekshirilmoqda...';
    }

    try {
      const res = await API.simulatePayment(this.currentProvider, val, this.currentAmount);

      setTimeout(() => {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<i class="fas fa-check-circle"></i> To\'lovni tasdiqlash';
        }
        this.closeModal();

        showToast(
          'To\'lov qabul qilindi!',
          `${res.provider}: ${formatUZS(res.amount)} muvaffaqiyatli to'landi. ID: ${res.transaction_id}`
        );

        if (this.activeCallback) {
          this.activeCallback(res);
        }
      }, 800);
    } catch (e) {
      console.error(e);
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = 'To\'lash';
      }
      showToast('Xatolik', 'To\'lov jarayonida xatolik yuz berdi');
    }
  },

  closeModal() {
    const modal = document.getElementById('payment-simulator-modal');
    if (modal) modal.classList.remove('active');
  }
};
