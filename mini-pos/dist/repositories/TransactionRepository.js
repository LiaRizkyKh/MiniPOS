"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionRepository = void 0;
const connection_1 = require("../database/connection");
const AppError_1 = require("../errors/AppError");
const Transaction_1 = require("../models/Transaction");
const datetime_1 = require("../utils/datetime");
class TransactionRepository {
    db;
    constructor() {
        this.db = connection_1.DatabaseConnection.getInstance();
    }
    create(userId, items, totalAmount, paymentMethod, transactionCode, cashAmount, changeAmount) {
        const insertTransaction = this.db.prepare(`INSERT INTO transactions (
                transaction_code,
                user_id,
                total_amount,
                payment_method,
                payment_status,
                cash_amount,
                change_amount
            ) VALUES (?, ?, ?, ?, 'SUCCESS', ?, ?)`);
        const insertDetail = this.db.prepare(`INSERT INTO transaction_details (
                transaction_id,
                product_id,
                product_name,
                product_price,
                quantity,
                subtotal
            ) VALUES (?, ?, ?, ?, ?, ?)`);
        const executeInTransaction = this.db.transaction(() => {
            const result = insertTransaction.run(transactionCode, userId, totalAmount, paymentMethod, cashAmount ?? null, changeAmount ?? null);
            const transactionId = result.lastInsertRowid;
            for (const item of items) {
                insertDetail.run(transactionId, item.productId, item.productName, item.price, item.quantity, item.subtotal);
            }
            return transactionId;
        });
        try {
            const id = executeInTransaction();
            return this.findById(id);
        }
        catch (err) {
            throw new AppError_1.DatabaseError("Gagal menyimpan transaksi", err);
        }
    }
    updateStatus(id, status) {
        if (!["PENDING", "SUCCESS", "FAILED"].includes(status)) {
            throw new AppError_1.ValidationError(`Status transaksi tidak valid: ${status}`);
        }
        this.findById(id);
        try {
            this.db.prepare("UPDATE transactions SET payment_status = ? WHERE id = ?").run(status, id);
            return this.findById(id);
        }
        catch (err) {
            throw new AppError_1.DatabaseError(`Gagal mengubah status transaksi #${id}`, err);
        }
    }
    findById(id) {
        const row = this.db.prepare("SELECT * FROM transactions WHERE id = ?").get(id);
        if (!row) {
            throw new AppError_1.NotFoundError(`Transaction #${id} tidak ditemukan`);
        }
        const details = this.db.prepare("SELECT * FROM transaction_details WHERE transaction_id = ?").all(id);
        const items = details.map((detail) => ({
            productId: detail.product_id,
            productName: detail.product_name,
            price: detail.product_price,
            quantity: detail.quantity,
            subtotal: detail.subtotal,
        }));
        return new Transaction_1.Transaction(row.id, row.transaction_code, row.user_id, items, row.total_amount, row.payment_method, row.payment_status, (0, datetime_1.parseDbDate)(row.transaction_date));
    }
    findAll() {
        const rows = this.db.prepare("SELECT id FROM transactions ORDER BY transaction_date DESC").all();
        return rows.map((row) => this.findById(row.id));
    }
    findByDateRange(startDate, endDate) {
        // transaction_date tersimpan UTC; parameter start/end adalah tanggal
        // kalender WIB — geser +7 jam agar batas harinya pas Jakarta.
        const rows = this.db.prepare(`SELECT id FROM transactions
             WHERE datetime(transaction_date, '+7 hours') >= ?
               AND datetime(transaction_date, '+7 hours') <= ?
             ORDER BY transaction_date DESC`).all(`${startDate} 00:00:00`, `${endDate} 23:59:59`);
        return rows.map((row) => this.findById(row.id));
    }
}
exports.TransactionRepository = TransactionRepository;
//# sourceMappingURL=TransactionRepository.js.map