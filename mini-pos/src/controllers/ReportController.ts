import { ReportView } from "../views/ReportView";
import { BrowserAPI } from "../utils/BrowserAPI";
import { SalesReport } from "../reports/SalesReport";
import { Transaction } from "../models/Transaction";
import { dtoToTransaction } from "../utils/mappers";
import { jakartaDateString } from "../utils/datetime";

/**
 * ReportController — mengelola halaman laporan.
 *
 * CATATAN ADAPTASI: pada modul PDF controller memanggil TransactionService
 * langsung. Di project ini frontend berjalan di browser, jadi data diambil
 * lewat HTTP (GET /api/transactions/range) melalui BrowserAPI, lalu
 * DTO di-map kembali ke model Transaction agar SalesReport bisa dipakai.
 */
export class ReportController {
    private view: ReportView;
    private currentTransactions: Transaction[] = [];

    constructor(private api: BrowserAPI) {
        this.view = new ReportView(
            (start, end) => this.handleFilter(start, end),
            () => this.handleExport()
        );

        // Load default (bulan ini, kalender WIB)
        const today = jakartaDateString();
        void this.handleFilter(`${today.slice(0, 7)}-01`, today);
    }

    private async handleFilter(startDate: string, endDate: string): Promise<void> {
        try {
            const result = await this.api.transactionGetByDateRange(startDate, endDate);
            if (!result.success || !result.data) {
                throw new Error(result.error ?? "Gagal memuat data laporan");
            }
            this.currentTransactions = result.data.map(dtoToTransaction);
            this.view.renderReport(this.currentTransactions);
        } catch (err) {
            console.error("Filter error:", err);
        }
    }

    private handleExport(): void {
        if (this.currentTransactions.length === 0) {
            alert("Tidak ada data untuk di-export");
            return;
        }

        const report = new SalesReport(this.currentTransactions);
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
