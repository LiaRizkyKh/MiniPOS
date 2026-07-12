"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockMovementRepository = void 0;
const connection_1 = require("../database/connection");
const AppError_1 = require("../errors/AppError");
const StockMovement_1 = require("../models/StockMovement");
const datetime_1 = require("../utils/datetime");
/**
 * StockMovementRepository — buku besar (ledger) perubahan stok
 * (Topik B: Modul Inventory & Supplier).
 *
 * Baris movement bersifat append-only: tidak ada update/delete —
 * riwayat stok tidak boleh diubah setelah tercatat.
 */
class StockMovementRepository {
    db;
    constructor() {
        this.db = connection_1.DatabaseConnection.getInstance();
    }
    /**
     * Catat satu movement. WAJIB dipanggil dari dalam db.transaction()
     * yang sama dengan perubahan stok produknya (lihat TransactionService
     * dan InventoryService) supaya atomik.
     */
    create(data) {
        try {
            const result = this.db.prepare(`INSERT INTO stock_movements (
                    product_id,
                    movement_type,
                    quantity_change,
                    stock_before,
                    stock_after,
                    reference_type,
                    reference_code,
                    note,
                    user_id
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(data.productId, data.movementType, data.quantityChange, data.stockBefore, data.stockAfter, data.referenceType, data.referenceCode ?? "", data.note ?? "", data.userId ?? null);
            return this.findById(result.lastInsertRowid);
        }
        catch (err) {
            throw new AppError_1.DatabaseError("Gagal mencatat pergerakan stok", err);
        }
    }
    findById(id) {
        const row = this.db.prepare("SELECT * FROM stock_movements WHERE id = ?").get(id);
        if (!row) {
            throw new AppError_1.NotFoundError(`Pergerakan stok #${id} tidak ditemukan`);
        }
        return this.mapToMovement(row);
    }
    /**
     * Riwayat movement terbaru, bisa difilter per produk dan/atau tipe.
     */
    findRecent(filter = {}) {
        const conditions = [];
        const params = [];
        if (filter.productId && filter.productId > 0) {
            conditions.push("product_id = ?");
            params.push(filter.productId);
        }
        if (filter.movementType && ["IN", "OUT", "ADJUSTMENT"].includes(filter.movementType)) {
            conditions.push("movement_type = ?");
            params.push(filter.movementType);
        }
        const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
        const limit = filter.limit && filter.limit > 0 ? Math.min(filter.limit, 500) : 100;
        const rows = this.db.prepare(`SELECT * FROM stock_movements ${where}
             ORDER BY created_at DESC, id DESC
             LIMIT ?`).all(...params, limit);
        return rows.map(row => this.mapToMovement(row));
    }
    /** Kartu stok: seluruh riwayat satu produk, urut dari yang terlama. */
    findByProduct(productId) {
        const rows = this.db.prepare("SELECT * FROM stock_movements WHERE product_id = ? ORDER BY created_at ASC, id ASC").all(productId);
        return rows.map(row => this.mapToMovement(row));
    }
    mapToMovement(row) {
        return new StockMovement_1.StockMovement(row.id, row.product_id, row.movement_type, row.quantity_change, row.stock_before, row.stock_after, row.reference_type, row.reference_code ?? "", row.note ?? "", row.user_id ?? null, (0, datetime_1.parseDbDate)(row.created_at));
    }
}
exports.StockMovementRepository = StockMovementRepository;
//# sourceMappingURL=StockMovementRepository.js.map