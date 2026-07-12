import { DashboardView } from "../views/DashboardView";
import { BrowserAPI } from "../utils/BrowserAPI";

/**
 * DashboardController — memanggil total laporan dari Express Server
 * (GET /api/reports/summary) lalu menyerahkannya ke DashboardView.
 * (Tugas Take-Home Utama #2)
 */
export class DashboardController {
    private view: DashboardView;
    private api: BrowserAPI;

    constructor(api: BrowserAPI) {
        this.api = api;
        this.view = new DashboardView();
        this.loadSummary();
    }

    private async loadSummary(): Promise<void> {
        const result = await this.api.reportSummary();

        if (result.success && result.data) {
            this.view.renderMetrics({
                revenue: result.data.todayRevenue,
                trxCount: result.data.todayTrxCount,
                lowStockCount: result.data.lowStockCount,
            });
            this.view.renderLowStockTable(result.data.lowStockProducts);
        } else {
            console.error("Gagal memuat laporan dashboard:", result.error);
        }
    }
}
