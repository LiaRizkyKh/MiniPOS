import { Transaction } from "../models/Transaction";
export declare class SalesReport {
    private transactions;
    constructor(transactions: Transaction[]);
    totalRevenue(): number;
    successfulTransactionCount(): number;
    revenueByPaymentMethod(): Map<string, number>;
    topSellingProducts(n?: number): {
        productName: string;
        qtySold: number;
        revenue: number;
    }[];
    transactionsByDateRange(start: Date, end: Date): Transaction[];
    dailySummary(dateString: string): {
        count: number;
        revenue: number;
    };
    dailyRevenue(): Map<string, number>;
    exportToCSV(): string;
}
//# sourceMappingURL=SalesReport.d.ts.map