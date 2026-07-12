import { DatabaseConnection } from "../database/connection";
import { ValidationError } from "../errors/AppError";
import { PaymentStrategy } from "../interfaces/PaymentStrategy";
import { Transaction, TransactionDetail } from "../models/Transaction";
import { ProductRepository } from "../repositories/ProductRepository";
import { StockMovementRepository } from "../repositories/StockMovementRepository";
import { TransactionRepository } from "../repositories/TransactionRepository";
import { formatDateTimeJakarta } from "../utils/datetime";

export class TransactionService {
    constructor(
        private transactionRepo: TransactionRepository,
        private productRepo: ProductRepository,
        private movementRepo: StockMovementRepository
    ) {}

    checkout(
        userId: number,
        cartItems: { productId: number; quantity: number }[],
        paymentStrategy: PaymentStrategy
    ): Transaction {
        if (cartItems.length === 0) {
            throw new ValidationError("Cart kosong - tambahkan item sebelum checkout");
        }

        const details: TransactionDetail[] = cartItems.map((item) => {
            if (item.quantity <= 0) {
                throw new ValidationError("Quantity harus lebih dari 0");
            }

            const product = this.productRepo.findById(item.productId);

            if (product.stock < item.quantity) {
                throw new ValidationError(
                    `Stok ${product.name} tidak cukup (sisa: ${product.stock})`
                );
            }

            return {
                productId: product.id,
                productName: product.name,
                price: product.price,
                quantity: item.quantity,
                subtotal: product.price * item.quantity,
            };
        });

        const totalAmount = details.reduce((sum, detail) => sum + detail.subtotal, 0);
        const paymentResult = paymentStrategy.processPayment(totalAmount);

        if (!paymentResult.success) {
            throw new ValidationError(`Pembayaran gagal: ${paymentResult.message}`);
        }

        const cashAmount =
            paymentStrategy.methodName === "CASH"
                ? totalAmount + (paymentResult.changeAmount ?? 0)
                : undefined;

        const db = DatabaseConnection.getInstance();
        const execute = db.transaction(() => {
            const transaction = this.transactionRepo.create(
                userId,
                details,
                totalAmount,
                paymentStrategy.methodName,
                paymentResult.transactionCode,
                cashAmount,
                paymentResult.changeAmount
            );

            // Topik B: setiap pemotongan stok penjualan tercatat sebagai
            // baris stock_movements — masih di dalam db.transaction yang
            // sama, jadi transaksi + stok + ledger atomik (all or nothing).
            for (const detail of details) {
                const { stockBefore, stockAfter } =
                    this.productRepo.updateStock(detail.productId, -detail.quantity);

                this.movementRepo.create({
                    productId: detail.productId,
                    movementType: "OUT",
                    quantityChange: -detail.quantity,
                    stockBefore,
                    stockAfter,
                    referenceType: "SALE",
                    referenceCode: transaction.code,
                    userId,
                });
            }

            return transaction;
        });

        return execute();
    }

    cancelTransaction(id: number): Transaction {
        const db = DatabaseConnection.getInstance();
        const execute = db.transaction(() => {
            const transaction = this.transactionRepo.findById(id);

            if (transaction.status !== "SUCCESS") {
                throw new ValidationError(
                    `Transaksi #${id} tidak bisa dibatalkan karena statusnya ${transaction.status}`
                );
            }

            // Pengembalian stok pembatalan juga tercatat di ledger (Topik B).
            for (const item of transaction.items) {
                const { stockBefore, stockAfter } =
                    this.productRepo.updateStock(item.productId, item.quantity);

                this.movementRepo.create({
                    productId: item.productId,
                    movementType: "IN",
                    quantityChange: item.quantity,
                    stockBefore,
                    stockAfter,
                    referenceType: "SALE_CANCEL",
                    referenceCode: transaction.code,
                    note: `Pembatalan transaksi ${transaction.code}`,
                    userId: transaction.userId,
                });
            }

            return this.transactionRepo.updateStatus(id, "FAILED");
        });

        return execute();
    }

    getAllTransaction(): Transaction[] {
        return this.transactionRepo.findAll();
    }

    getByDateRange(startDate: string, endDate: string): Transaction[] {
        return this.transactionRepo.findByDateRange(startDate, endDate);
    }

    generateReceipt(transaction: Transaction): string {
        const lines: string[] = [
            "========================================",
            "              MINI POS",
            "          STRUK PEMBAYARAN",
            "========================================",
            `Kode    : ${transaction.code}`,
            `Tanggal : ${formatDateTimeJakarta(transaction.transactionDate)} WIB`,
            `Metode  : ${transaction.paymentMethod}`,
            "----------------------------------------",
        ];

        for (const item of transaction.items) {
            lines.push(
                `${item.productName}`,
                `  ${item.quantity} x Rp ${item.price.toLocaleString("id-ID")} = Rp ${item.subtotal.toLocaleString("id-ID")}`
            );
        }

        lines.push(
            "----------------------------------------",
            `Total   : Rp ${transaction.totalAmount.toLocaleString("id-ID")}`,
            `Status  : ${transaction.status}`,
            "========================================"
        );

        return lines.join("\n");
    }
}
