import { BrowserAPI } from "../utils/BrowserAPI";
/**
 * DashboardController — memanggil total laporan dari Express Server
 * (GET /api/reports/summary) lalu menyerahkannya ke DashboardView.
 * (Tugas Take-Home Utama #2)
 */
export declare class DashboardController {
    private view;
    private api;
    constructor(api: BrowserAPI);
    private loadSummary;
}
//# sourceMappingURL=DashboardController.d.ts.map