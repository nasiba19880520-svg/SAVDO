// SavdoHub - Analytics & Financial Metrics with Chart.js

const Analytics = {
  salesChart: null,
  paymentsChart: null,

  async init() {
    await this.loadData();
  },

  async loadData() {
    const data = await API.getAnalyticsSummary();
    if (!data) return;

    this.renderKPIs(data);
    this.renderCharts(data);
    this.renderLowStockList(data.low_stock_items);
  },

  renderKPIs(data) {
    const todayEl = document.getElementById("kpi-today-revenue");
    const totalEl = document.getElementById("kpi-total-revenue");
    const profitEl = document.getElementById("kpi-profit");
    const debtsEl = document.getElementById("kpi-debts");

    if (todayEl) todayEl.textContent = formatUZS(data.today_revenue);
    if (totalEl) totalEl.textContent = formatUZS(data.total_revenue);
    if (profitEl) profitEl.textContent = formatUZS(data.estimated_profit);
    if (debtsEl) debtsEl.textContent = formatUZS(data.active_debts_total);
  },

  renderCharts(data) {
    // 1. Savdo Dinamikasi (Line/Bar Chart)
    const salesCanvas = document.getElementById("sales-trend-chart");
    if (salesCanvas && window.Chart) {
      if (this.salesChart) {
        this.salesChart.destroy();
      }

      const ctx = salesCanvas.getContext("2d");
      this.salesChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: data.chart_data.labels,
          datasets: [{
            label: "Kunlik savdo tushumi (so'm)",
            data: data.chart_data.values,
            backgroundColor: 'rgba(16, 185, 129, 0.65)',
            borderColor: '#10b981',
            borderWidth: 2,
            borderRadius: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: '#94a3b8', font: { family: 'Plus Jakarta Sans' } } }
          },
          scales: {
            x: {
              grid: { color: 'rgba(255, 255, 255, 0.05)' },
              ticks: { color: '#94a3b8' }
            },
            y: {
              grid: { color: 'rgba(255, 255, 255, 0.05)' },
              ticks: {
                color: '#94a3b8',
                callback: function(value) {
                  return (value / 1000).toLocaleString() + 'k';
                }
              }
            }
          }
        }
      });
    }

    // 2. To'lov Turlari Taqsimoti (Doughnut Chart)
    const payCanvas = document.getElementById("payments-dist-chart");
    if (payCanvas && window.Chart) {
      if (this.paymentsChart) {
        this.paymentsChart.destroy();
      }

      const pStats = data.payment_stats;
      const ctx = payCanvas.getContext("2d");
      this.paymentsChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: Object.keys(pStats),
          datasets: [{
            data: Object.values(pStats),
            backgroundColor: [
              '#10b981', // Naqd
              '#0073ff', // Click
              '#00cccc', // Payme
              '#7000ff', // Uzum
              '#f59e0b'  // Qarz
            ],
            borderColor: '#111827',
            borderWidth: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: '#94a3b8', font: { family: 'Plus Jakarta Sans' } }
            }
          }
        }
      });
    }
  },

  renderLowStockList(items) {
    const listEl = document.getElementById("analytics-low-stock-list");
    if (!listEl) return;

    if (!items || items.length === 0) {
      listEl.innerHTML = `<div style="color:var(--text-dim); text-align:center; padding:1rem;">Barcha mahsulotlar yetarli miqdorda mavjud</div>`;
      return;
    }

    listEl.innerHTML = items.map(item => `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:0.6rem 0; border-bottom:1px solid var(--border-glass);">
        <div>
          <div style="font-size:0.88rem; font-weight:600;">${item.title}</div>
          <div style="font-size:0.75rem; color:var(--text-dim);">${item.category}</div>
        </div>
        <div style="background:rgba(244,63,94,0.15); color:#f43f5e; padding:0.2rem 0.6rem; border-radius:var(--radius-sm); font-size:0.8rem; font-weight:800;">
          Qoldiq: ${item.stock} ${item.unit}
        </div>
      </div>
    `).join('');
  }
};
