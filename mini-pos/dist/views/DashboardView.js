"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardView = void 0;
class DashboardView {
    renderMetrics(data) {
        const revenueEl = document.querySelector("#today-revenue");
        const trxEl = document.querySelector("#today-trx");
        const lowStockEl = document.querySelector("#low-stock-count");
        if (revenueEl) {
            revenueEl.textContent = `Rp ${data.revenue.toLocaleString("id-ID")}`;
        }
        if (trxEl) {
            trxEl.textContent = String(data.trxCount);
        }
        if (lowStockEl) {
            lowStockEl.textContent = String(data.lowStockCount);
        }
    }
    renderLowStockTable(products) {
        const tableBody = document.querySelector("#low-stock-table");
        if (!tableBody)
            return;
        if (products.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="3" style="text-align: center;">
                        Semua stok aman
                    </td>
                </tr>
            `;
            return;
        }
        tableBody.innerHTML = products.map(p => `
            <tr>
                <td><code>${p.sku}</code></td>
                <td>${p.name}</td>
                <td><mark>${p.stock}</mark></td>
            </tr>
            `).join("");
    }
}
exports.DashboardView = DashboardView;
//# sourceMappingURL=DashboardView.js.map