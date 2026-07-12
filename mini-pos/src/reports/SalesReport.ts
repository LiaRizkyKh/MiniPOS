import { Transaction, TransactionDetail } from "../models/Transaction";
import { jakartaDateString } from "../utils/datetime";

export class SalesReport {
    constructor(private transactions: Transaction[]) {}

    totalRevenue(): number {
        return this.transactions
        .filter(t => t.status === "SUCCESS")
        .reduce((sum, t) => sum + t.totalAmount, 0);
    }

    successfulTransactionCount(): number {
        return this.transactions
        .filter(t => t.status === "SUCCESS")
        .length;
    }

    revenueByPaymentMethod(): Map<string, number>{
        return this.transactions
        .filter(t => t.status === "SUCCESS")
        .reduce((map, t) => {
            const current = map.get(t.paymentMethod) ?? 0;
            map.set(t.paymentMethod, current + t.totalAmount);
            return map;
        }, new Map<string, number>);
    }

    topSellingProducts(n: number = 5): { productName: string; qtySold: number; revenue: number }[] {
        // 1. flatMap: kumpulkan semua items dari semua transaksi sukses
        const allItems = this.transactions
        .filter(t => t.status === "SUCCESS")
        .flatMap(t => t.items);
        const grouped = allItems.reduce((map, item) => {
            const key = item.productName;
            const existing = map.get(key) ?? { productName: key, qtySold: 0, revenue: 0 }
            existing.qtySold += item.quantity;
            existing.revenue += item.subtotal;
            map.set(key, existing);
            return map;
        }, new Map<string, { productName: string; qtySold: number; revenue: number }>());

        return Array.from(grouped.values())
                .sort((a, b) => b.qtySold - a.qtySold)
                .slice(0, n);
    }

    transactionsByDateRange(start: Date, end: Date): Transaction[] {
        return this.transactions.filter(t =>
            t.transactionDate >= start && t.transactionDate <= end
        );
    }

    dailySummary(dateString: string): { count: number; revenue: number } {
        const dayTrx = this.transactions
            .filter(t =>
                jakartaDateString(t.transactionDate) === dateString &&
                t.status === "SUCCESS"
            );

        return {
            count: dayTrx.length,
            revenue: dayTrx.reduce((sum, t) => sum + t.totalAmount, 0),
        };
    }

    dailyRevenue(): Map<string, number> {
        const dailyMap = this.transactions
            .filter(t => t.status === "SUCCESS")
            .reduce((map, t) => {
                const dateKey = jakartaDateString(t.transactionDate);
                const current = map.get(dateKey) ?? 0;
                map.set(dateKey, current + t.totalAmount);
                return map;
            }, new Map<string, number>());
        
        return new Map(
            Array.from(dailyMap.entries()).sort((a, b) => a[0].localeCompare(b[0]))
        );
    }

    exportToCSV(): string {
        const header = "Kode, Tanggal, Payment Method, Total, Status";
        const rows = this.transactions
            .filter(t => t.status === "SUCCESS")
            .map(t => [
                t.code,
                jakartaDateString(t.transactionDate),
                t.paymentMethod,
                t.totalAmount,
                t.status
            ].join(","));
        
        return [header, ...rows].join("\n");
    }


}