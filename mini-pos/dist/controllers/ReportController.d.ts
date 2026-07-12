import { BrowserAPI } from "../utils/BrowserAPI";
/**
 * ReportController — mengelola halaman laporan.
 *
 * CATATAN ADAPTASI: pada modul PDF controller memanggil TransactionService
 * langsung. Di project ini frontend berjalan di browser, jadi data diambil
 * lewat HTTP (GET /api/transactions/range) melalui BrowserAPI, lalu
 * DTO di-map kembali ke model Transaction agar SalesReport bisa dipakai.
 */
export declare class ReportController {
    private api;
    private view;
    private currentTransactions;
    constructor(api: BrowserAPI);
    private handleFilter;
    private handleExport;
}
//# sourceMappingURL=ReportController.d.ts.map