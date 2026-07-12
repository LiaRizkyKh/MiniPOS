"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
const DashboardView_1 = require("../views/DashboardView");
/**
 * DashboardController — memanggil total laporan dari Express Server
 * (GET /api/reports/summary) lalu menyerahkannya ke DashboardView.
 * (Tugas Take-Home Utama #2)
 */
class DashboardController {
    view;
    api;
    constructor(api) {
        this.api = api;
        this.view = new DashboardView_1.DashboardView();
        this.loadSummary();
    }
    async loadSummary() {
        const result = await this.api.reportSummary();
        if (result.success && result.data) {
            this.view.renderMetrics({
                revenue: result.data.todayRevenue,
                trxCount: result.data.todayTrxCount,
                lowStockCount: result.data.lowStockCount,
            });
            this.view.renderLowStockTable(result.data.lowStockProducts);
        }
        else {
            console.error("Gagal memuat laporan dashboard:", result.error);
        }
    }
}
exports.DashboardController = DashboardController;
//# sourceMappingURL=DashboardController.js.map