"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SalesReport = void 0;
const datetime_1 = require("../utils/datetime");
class SalesReport {
    transactions;
    constructor(transactions) {
        this.transactions = transactions;
    }
    totalRevenue() {
        return this.transactions
            .filter(t => t.status === "SUCCESS")
            .reduce((sum, t) => sum + t.totalAmount, 0);
    }
    successfulTransactionCount() {
        return this.transactions
            .filter(t => t.status === "SUCCESS")
            .length;
    }
    revenueByPaymentMethod() {
        return this.transactions
            .filter(t => t.status === "SUCCESS")
            .reduce((map, t) => {
            const current = map.get(t.paymentMethod) ?? 0;
            map.set(t.paymentMethod, current + t.totalAmount);
            return map;
        }, new Map);
    }
    topSellingProducts(n = 5) {
        // 1. flatMap: kumpulkan semua items dari semua transaksi sukses
        const allItems = this.transactions
            .filter(t => t.status === "SUCCESS")
            .flatMap(t => t.items);
        const grouped = allItems.reduce((map, item) => {
            const key = item.productName;
            const existing = map.get(key) ?? { productName: key, qtySold: 0, revenue: 0 };
            existing.qtySold += item.quantity;
            existing.revenue += item.subtotal;
            map.set(key, existing);
            return map;
        }, new Map());
        return Array.from(grouped.values())
            .sort((a, b) => b.qtySold - a.qtySold)
            .slice(0, n);
    }
    transactionsByDateRange(start, end) {
        return this.transactions.filter(t => t.transactionDate >= start && t.transactionDate <= end);
    }
    dailySummary(dateString) {
        const dayTrx = this.transactions
            .filter(t => (0, datetime_1.jakartaDateString)(t.transactionDate) === dateString &&
            t.status === "SUCCESS");
        return {
            count: dayTrx.length,
            revenue: dayTrx.reduce((sum, t) => sum + t.totalAmount, 0),
        };
    }
    dailyRevenue() {
        const dailyMap = this.transactions
            .filter(t => t.status === "SUCCESS")
            .reduce((map, t) => {
            const dateKey = (0, datetime_1.jakartaDateString)(t.transactionDate);
            const current = map.get(dateKey) ?? 0;
            map.set(dateKey, current + t.totalAmount);
            return map;
        }, new Map());
        return new Map(Array.from(dailyMap.entries()).sort((a, b) => a[0].localeCompare(b[0])));
    }
    exportToCSV() {
        const header = "Kode, Tanggal, Payment Method, Total, Status";
        const rows = this.transactions
            .filter(t => t.status === "SUCCESS")
            .map(t => [
            t.code,
            (0, datetime_1.jakartaDateString)(t.transactionDate),
            t.paymentMethod,
            t.totalAmount,
            t.status
        ].join(","));
        return [header, ...rows].join("\n");
    }
}
exports.SalesReport = SalesReport;
//# sourceMappingURL=SalesReport.js.map