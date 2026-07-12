"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryDbRepository = void 0;
const Category_1 = require("../models/Category");
const connection_1 = require("../database/connection");
const AppError_1 = require("../errors/AppError");
/**
 * CategoryDbRepository — repository kategori berbasis SQLite.
 * (Pengganti CategoryRepository in-memory dari praktikum awal.)
 */
class CategoryDbRepository {
    db;
    constructor() {
        this.db = connection_1.DatabaseConnection.getInstance();
    }
    findAll() {
        const rows = this.db
            .prepare("SELECT * FROM categories ORDER BY name ASC")
            .all();
        return rows.map(row => this.mapToCategory(row));
    }
    findById(id) {
        const row = this.db
            .prepare("SELECT * FROM categories WHERE id = ?")
            .get(id);
        if (!row) {
            throw new AppError_1.NotFoundError(`Kategori dengan ID ${id} tidak ditemukan`);
        }
        return this.mapToCategory(row);
    }
    /**
     * Hitung jumlah produk aktif per kategori (untuk tabel kategori).
     */
    countProducts(categoryId) {
        const row = this.db
            .prepare("SELECT COUNT(*) AS total FROM products WHERE category_id = ? AND is_active = 1")
            .get(categoryId);
        return row.total;
    }
    create(data) {
        try {
            const result = this.db
                .prepare("INSERT INTO categories (name, description) VALUES (?, ?)")
                .run(data.name, data.description ?? "");
            return this.findById(result.lastInsertRowid);
        }
        catch (err) {
            throw new AppError_1.DatabaseError("Gagal menyimpan kategori", err);
        }
    }
    update(id, data) {
        this.findById(id);
        try {
            this.db.prepare(`UPDATE categories SET
                    name = COALESCE(?, name),
                    description = COALESCE(?, description)
                 WHERE id = ?`).run(data.name ?? null, data.description ?? null, id);
            return this.findById(id);
        }
        catch (err) {
            throw new AppError_1.DatabaseError(`Gagal update kategori ID ${id}`, err);
        }
    }
    delete(id) {
        this.findById(id);
        const count = this.countProducts(id);
        if (count > 0) {
            throw new AppError_1.ValidationError(`Kategori tidak bisa dihapus — masih ada ${count} produk di dalamnya`);
        }
        this.db.prepare("DELETE FROM categories WHERE id = ?").run(id);
    }
    mapToCategory(row) {
        return new Category_1.Category(row.id, row.name, row.description ?? "");
    }
}
exports.CategoryDbRepository = CategoryDbRepository;
//# sourceMappingURL=CategoryDbRepository.js.map