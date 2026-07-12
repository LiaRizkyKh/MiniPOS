import { Transaction, TransactionDetail } from "../models/Transaction";
export declare class TransactionRepository {
    private db;
    constructor();
    create(userId: number, items: TransactionDetail[], totalAmount: number, paymentMethod: string, transactionCode: string, cashAmount?: number, changeAmount?: number): Transaction;
    updateStatus(id: number, status: string): Transaction;
    findById(id: number): Transaction;
    findAll(): Transaction[];
    findByDateRange(startDate: string, endDate: string): Transaction[];
}
//# sourceMappingURL=TransactionRepository.d.ts.map