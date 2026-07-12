"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductRepository = void 0;
const Product_1 = require("../models/Product");
const connection_1 = require("../database/connection");
const AppError_1 = require("../errors/AppError");
class ProductRepository {
    db;
    constructor() {
        this.db = connection_1.DatabaseConnection.getInstance();
    }
    findAll() {
        const rows = this.db
            .prepare("SELECT * FROM products WHERE is_active = 1 ORDER BY name ASC")
            .all();
        return rows.map(row => this.mapToProduct(row));
    }
    findById(id) {
        const row = this.db
            .prepare("SELECT * FROM products WHERE id = ?")
            .get(id);
        if (!row) {
            throw new AppError_1.NotFoundError(`Product dengan ID ${id} tidak ditemukan`);
        }
        return this.mapToProduct(row);
    }
    findBySku(sku) {
        const row = this.db
            .prepare("SELECT * FROM products WHERE sku = ?")
            .get(sku.toUpperCase());
        return row ? this.mapToProduct(row) : undefined;
    }
    /**
     * Product CRUD
     */
    create(data) {
        try {
            const result = this.db.prepare(`INSERT INTO products (sku, name, category_id, price, stock, description, min_stock)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`).run(data.sku.toUpperCase(), data.name, data.categoryId, data.price, data.stock, data.description ?? "", data.minStock ?? 5);
            return this.findById(result.lastInsertRowid);
        }
        catch (err) {
            if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
                throw new AppError_1.ValidationError(`SKU '${data.sku}' sudah digunakan`);
            }
            if (err.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
                throw new AppError_1.ValidationError(`Category ID ${data.categoryId} tidak ditemukan`);
            }
            throw new AppError_1.DatabaseError("Gagal menyimpan produk", err);
        }
    }
    update(id, data) {
        this.findById(id);
        try {
            this.db.prepare(`UPDATE products SET
                    name = COALESCE(?, name),
                    price = COALESCE(?, price),
                    stock = COALESCE(?, stock),
                    category_id = COALESCE(?, category_id),
                    description = COALESCE(?, description),
                    min_stock = COALESCE(?, min_stock),
                    updated_at = datetime('now')
                 WHERE id = ?`).run(data.name ?? null, data.price ?? null, data.stock ?? null, data.categoryId ?? null, data.description ?? null, data.minStock ?? null, id);
            return this.findById(id);
        }
        catch (err) {
            throw new AppError_1.DatabaseError(`Gagal update produk ID ${id}`, err);
        }
    }
    delete(id) {
        this.findById(id);
        this.db.prepare("UPDATE products SET is_active = 0, updated_at = datetime('now') WHERE id = ?").run(id);
    }
    search(keyword) {
        const rows = this.db.prepare(`SELECT * FROM products
            WHERE is_active = 1
            AND (name LIKE ? OR sku LIKE ?)
            ORDER BY name`).all(`%${keyword}%`, `%${keyword}%`);
        return rows.map(row => this.mapToProduct(row));
    }
    findByCategory(categoryId) {
        const rows = this.db.prepare("SELECT * FROM products WHERE category_id = ? AND is_active = 1").all(categoryId);
        return rows.map(row => this.mapToProduct(row));
    }
    /**
     * Produk dengan stok <= batas minimumnya sendiri (kolom min_stock,
     * Topik B) — bukan lagi ambang hardcoded 5.
     */
    findLowStock() {
        const rows = this.db.prepare("SELECT * FROM products WHERE stock <= min_stock AND is_active = 1 ORDER BY name").all();
        return rows.map(row => this.mapToProduct(row));
    }
    /**
     * Ubah stok dan kembalikan stok sebelum/sesudah — dipakai Service
     * untuk mencatat baris stock_movements tanpa query ulang (Topik B).
     */
    updateStock(id, quantityChange) {
        const product = this.findById(id);
        const newStock = product.stock + quantityChange;
        if (newStock < 0) {
            throw new AppError_1.ValidationError(`Stok ${product.name} tidak cukup: tersedia ${product.stock}`);
        }
        this.db.prepare("UPDATE products SET stock = ?, updated_at = datetime('now') WHERE id = ? AND is_active = 1").run(newStock, id);
        return { stockBefore: product.stock, stockAfter: newStock };
    }
    /**
     * Peta id → nama SEMUA produk (termasuk yang sudah di-soft-delete) —
     * untuk melabeli riwayat stock_movements / pembelian lama (Topik B).
     */
    nameMap() {
        const rows = this.db.prepare("SELECT id, name FROM products").all();
        return new Map(rows.map(row => [row.id, row.name]));
    }
    mapToProduct(row) {
        const product = new Product_1.Product(row.id, row.sku, row.name, row.price, row.stock, row.category_id, row.description ?? "", row.min_stock ?? 5);
        if (row.is_active === 0) {
            product.deactivate();
        }
        return product;
    }
}
exports.ProductRepository = ProductRepository;
//# sourceMappingURL=ProductRepository.js.map