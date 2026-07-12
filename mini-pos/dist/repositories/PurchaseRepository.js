"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchaseRepository = void 0;
const connection_1 = require("../database/connection");
const AppError_1 = require("../errors/AppError");
const Purchase_1 = require("../models/Purchase");
const datetime_1 = require("../utils/datetime");
/**
 * PurchaseRepository — repository pembelian / penerimaan stok
 * (Topik B: Modul Inventory & Supplier). Pola sama dengan
 * TransactionRepository: header + details disimpan bersama.
 *
 * Catatan: create() TIDAK membuka db.transaction sendiri — ia dipanggil
 * dari dalam db.transaction() milik InventoryService.receiveStock()
 * bersama update stok + pencatatan stock_movements (satu unit atomik).
 */
class PurchaseRepository {
    db;
    constructor() {
        this.db = connection_1.DatabaseConnection.getInstance();
    }
    create(purchaseCode, supplierId, userId, items, totalCost, note) {
        const insertPurchase = this.db.prepare(`INSERT INTO purchases (purchase_code, supplier_id, user_id, total_cost, note)
             VALUES (?, ?, ?, ?, ?)`);
        const insertDetail = this.db.prepare(`INSERT INTO purchase_details (
                purchase_id,
                product_id,
                product_name,
                unit_cost,
                quantity,
                subtotal
            ) VALUES (?, ?, ?, ?, ?, ?)`);
        try {
            const result = insertPurchase.run(purchaseCode, supplierId, userId, totalCost, note);
            const purchaseId = result.lastInsertRowid;
            for (const item of items) {
                insertDetail.run(purchaseId, item.productId, item.productName, item.unitCost, item.quantity, item.subtotal);
            }
            return this.findById(purchaseId);
        }
        catch (err) {
            throw new AppError_1.DatabaseError("Gagal menyimpan pembelian", err);
        }
    }
    findById(id) {
        const row = this.db.prepare("SELECT * FROM purchases WHERE id = ?").get(id);
        if (!row) {
            throw new AppError_1.NotFoundError(`Pembelian #${id} tidak ditemukan`);
        }
        const details = this.db.prepare("SELECT * FROM purchase_details WHERE purchase_id = ?").all(id);
        const items = details.map((detail) => ({
            productId: detail.product_id,
            productName: detail.product_name,
            unitCost: detail.unit_cost,
            quantity: detail.quantity,
            subtotal: detail.subtotal,
        }));
        return new Purchase_1.Purchase(row.id, row.purchase_code, row.supplier_id, row.user_id, items, row.total_cost, row.note ?? "", (0, datetime_1.parseDbDate)(row.purchase_date));
    }
    findAll() {
        const rows = this.db.prepare("SELECT id FROM purchases ORDER BY purchase_date DESC, id DESC").all();
        return rows.map((row) => this.findById(row.id));
    }
    findBySupplier(supplierId) {
        const rows = this.db.prepare("SELECT id FROM purchases WHERE supplier_id = ? ORDER BY purchase_date DESC, id DESC").all(supplierId);
        return rows.map((row) => this.findById(row.id));
    }
    /**
     * Nomor urut pembelian pada tanggal tertentu (kalender WIB) — untuk
     * membuat purchase_code berformat PO-YYYYMMDD-XXXX.
     */
    countByDate(dateYmd) {
        const row = this.db.prepare("SELECT COUNT(*) AS total FROM purchases WHERE date(purchase_date, '+7 hours') = ?").get(dateYmd);
        return row.total;
    }
}
exports.PurchaseRepository = PurchaseRepository;
//# sourceMappingURL=PurchaseRepository.js.map