"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportController = void 0;
const ReportView_1 = require("../views/ReportView");
const SalesReport_1 = require("../reports/SalesReport");
const mappers_1 = require("../utils/mappers");
const datetime_1 = require("../utils/datetime");
/**
 * ReportController — mengelola halaman laporan.
 *
 * CATATAN ADAPTASI: pada modul PDF controller memanggil TransactionService
 * langsung. Di project ini frontend berjalan di browser, jadi data diambil
 * lewat HTTP (GET /api/transactions/range) melalui BrowserAPI, lalu
 * DTO di-map kembali ke model Transaction agar SalesReport bisa dipakai.
 */
class ReportController {
    api;
    view;
    currentTransactions = [];
    constructor(api) {
        this.api = api;
        this.view = new ReportView_1.ReportView((start, end) => this.handleFilter(start, end), () => this.handleExport());
        // Load default (bulan ini, kalender WIB)
        const today = (0, datetime_1.jakartaDateString)();
        void this.handleFilter(`${today.slice(0, 7)}-01`, today);
    }
    async handleFilter(startDate, endDate) {
        try {
            const result = await this.api.transactionGetByDateRange(startDate, endDate);
            if (!result.success || !result.data) {
                throw new Error(result.error ?? "Gagal memuat data laporan");
            }
            this.currentTransactions = result.data.map(mappers_1.dtoToTransaction);
            this.view.renderReport(this.currentTransactions);
        }
        catch (err) {
            console.error("Filter error:", err);
        }
    }
    handleExport() {
        if (this.currentTransactions.length === 0) {
            alert("Tidak ada data untuk di-export");
            return;
        }
        const report = new SalesReport_1.SalesReport(this.currentTransactions);
        const csv = report.exportToCSV();
        // Trigger download
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `sales-report-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(link.href);
    }
}
exports.ReportController = ReportController;
//# sourceMappingURL=ReportController.js.map