import Database from "better-sqlite3";
import { DatabaseConnection } from "../database/connection";
import { DatabaseError, NotFoundError, ValidationError } from "../errors/AppError";
import { Transaction, TransactionDetail } from "../models/Transaction";
import { parseDbDate } from "../utils/datetime";

export class TransactionRepository {
    private db: Database.Database;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    create(
        userId: number,
        items: TransactionDetail[],
        totalAmount: number,
        paymentMethod: string,
        transactionCode: string,
        cashAmount?: number,
        changeAmount?: number
    ): Transaction {
        const insertTransaction = this.db.prepare(
            `INSERT INTO transactions (
                transaction_code,
                user_id,
                total_amount,
                payment_method,
                payment_status,
                cash_amount,
                change_amount
            ) VALUES (?, ?, ?, ?, 'SUCCESS', ?, ?)`
        );

        const insertDetail = this.db.prepare(
            `INSERT INTO transaction_details (
                transaction_id,
                product_id,
                product_name,
                product_price,
                quantity,
                subtotal
            ) VALUES (?, ?, ?, ?, ?, ?)`
        );

        const executeInTransaction = this.db.transaction(() => {
            const result = insertTransaction.run(
                transactionCode,
                userId,
                totalAmount,
                paymentMethod,
                cashAmount ?? null,
                changeAmount ?? null
            );

            const transactionId = result.lastInsertRowid as number;

            for (const item of items) {
                insertDetail.run(
                    transactionId,
                    item.productId,
                    item.productName,
                    item.price,
                    item.quantity,
                    item.subtotal
                );
            }

            return transactionId;
        });

        try {
            const id = executeInTransaction();
            return this.findById(id);
        } catch (err: any) {
            throw new DatabaseError("Gagal menyimpan transaksi", err);
        }
    }

    updateStatus(id: number, status: string): Transaction {
        if (!["PENDING", "SUCCESS", "FAILED"].includes(status)) {
            throw new ValidationError(`Status transaksi tidak valid: ${status}`);
        }

        this.findById(id);

        try {
            this.db.prepare(
                "UPDATE transactions SET payment_status = ? WHERE id = ?"
            ).run(status, id);

            return this.findById(id);
        } catch (err: any) {
            throw new DatabaseError(`Gagal mengubah status transaksi #${id}`, err);
        }
    }

    findById(id: number): Transaction {
        const row = this.db.prepare(
            "SELECT * FROM transactions WHERE id = ?"
        ).get(id) as any | undefined;

        if (!row) {
            throw new NotFoundError(`Transaction #${id} tidak ditemukan`);
        }

        const details = this.db.prepare(
            "SELECT * FROM transaction_details WHERE transaction_id = ?"
        ).all(id) as any[];

        const items: TransactionDetail[] = details.map((detail) => ({
            productId: detail.product_id,
            productName: detail.product_name,
            price: detail.product_price,
            quantity: detail.quantity,
            subtotal: detail.subtotal,
        }));

        return new Transaction(
            row.id,
            row.transaction_code,
            row.user_id,
            items,
            row.total_amount,
            row.payment_method,
            row.payment_status,
            parseDbDate(row.transaction_date)
        );
    }

    findAll(): Transaction[] {
        const rows = this.db.prepare(
            "SELECT id FROM transactions ORDER BY transaction_date DESC"
        ).all() as any[];

        return rows.map((row) => this.findById(row.id));
    }

    findByDateRange(startDate: string, endDate: string): Transaction[] {
        // transaction_date tersimpan UTC; parameter start/end adalah tanggal
        // kalender WIB — geser +7 jam agar batas harinya pas Jakarta.
        const rows = this.db.prepare(
            `SELECT id FROM transactions
             WHERE datetime(transaction_date, '+7 hours') >= ?
               AND datetime(transaction_date, '+7 hours') <= ?
             ORDER BY transaction_date DESC`
        ).all(`${startDate} 00:00:00`, `${endDate} 23:59:59`) as any[];

        return rows.map((row) => this.findById(row.id));
    }
}
