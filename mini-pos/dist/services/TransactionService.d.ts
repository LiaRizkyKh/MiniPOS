import { PaymentStrategy } from "../interfaces/PaymentStrategy";
import { Transaction } from "../models/Transaction";
import { ProductRepository } from "../repositories/ProductRepository";
import { StockMovementRepository } from "../repositories/StockMovementRepository";
import { TransactionRepository } from "../repositories/TransactionRepository";
export declare class TransactionService {
    private transactionRepo;
    private productRepo;
    private movementRepo;
    constructor(transactionRepo: TransactionRepository, productRepo: ProductRepository, movementRepo: StockMovementRepository);
    checkout(userId: number, cartItems: {
        productId: number;
        quantity: number;
    }[], paymentStrategy: PaymentStrategy): Transaction;
    cancelTransaction(id: number): Transaction;
    getAllTransaction(): Transaction[];
    getByDateRange(startDate: string, endDate: string): Transaction[];
    generateReceipt(transaction: Transaction): string;
}
//# sourceMappingURL=TransactionService.d.ts.map