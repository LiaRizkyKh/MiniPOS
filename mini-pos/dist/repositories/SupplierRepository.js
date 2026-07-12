"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierRepository = void 0;
const Supplier_1 = require("../models/Supplier");
const connection_1 = require("../database/connection");
const AppError_1 = require("../errors/AppError");
/**
 * SupplierRepository — repository supplier berbasis SQLite
 * (Topik B: Modul Inventory & Supplier). Pola sama dengan ProductRepository:
 * prepared statements, soft delete via is_active.
 */
class SupplierRepository {
    db;
    constructor() {
        this.db = connection_1.DatabaseConnection.getInstance();
    }
    findAll() {
        const rows = this.db
            .prepare("SELECT * FROM suppliers WHERE is_active = 1 ORDER BY name ASC")
            .all();
        return rows.map(row => this.mapToSupplier(row));
    }
    findById(id) {
        const row = this.db
            .prepare("SELECT * FROM suppliers WHERE id = ?")
            .get(id);
        if (!row) {
            throw new AppError_1.NotFoundError(`Supplier dengan ID ${id} tidak ditemukan`);
        }
        return this.mapToSupplier(row);
    }
    /**
     * Hitung jumlah pembelian yang pernah dilakukan ke supplier ini
     * (untuk tabel supplier di frontend).
     */
    countPurchases(supplierId) {
        const row = this.db
            .prepare("SELECT COUNT(*) AS total FROM purchases WHERE supplier_id = ?")
            .get(supplierId);
        return row.total;
    }
    create(data) {
        try {
            const result = this.db.prepare(`INSERT INTO suppliers (name, contact_person, phone, email, address)
                 VALUES (?, ?, ?, ?, ?)`).run(data.name, data.contactPerson ?? "", data.phone, data.email ?? "", data.address ?? "");
            return this.findById(result.lastInsertRowid);
        }
        catch (err) {
            throw new AppError_1.DatabaseError("Gagal menyimpan supplier", err);
        }
    }
    update(id, data) {
        this.findById(id);
        try {
            this.db.prepare(`UPDATE suppliers SET
                    name = COALESCE(?, name),
                    contact_person = COALESCE(?, contact_person),
                    phone = COALESCE(?, phone),
                    email = COALESCE(?, email),
                    address = COALESCE(?, address)
                 WHERE id = ?`).run(data.name ?? null, data.contactPerson ?? null, data.phone ?? null, data.email ?? null, data.address ?? null, id);
            return this.findById(id);
        }
        catch (err) {
            throw new AppError_1.DatabaseError(`Gagal update supplier ID ${id}`, err);
        }
    }
    /** Soft delete — riwayat pembelian tetap merujuk supplier lama. */
    delete(id) {
        this.findById(id);
        this.db.prepare("UPDATE suppliers SET is_active = 0 WHERE id = ?").run(id);
    }
    /**
     * Peta id → nama SEMUA supplier (termasuk yang nonaktif) —
     * untuk melabeli riwayat pembelian lama.
     */
    nameMap() {
        const rows = this.db.prepare("SELECT id, name FROM suppliers").all();
        return new Map(rows.map(row => [row.id, row.name]));
    }
    mapToSupplier(row) {
        const supplier = new Supplier_1.Supplier(row.id, row.name, row.phone, row.contact_person ?? "", row.email ?? "", row.address ?? "");
        if (row.is_active === 0) {
            supplier.deactivate();
        }
        return supplier;
    }
}
exports.SupplierRepository = SupplierRepository;
//# sourceMappingURL=SupplierRepository.js.map