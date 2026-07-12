// import { BaseRepository } from "./BaseRepository";
import Database from "better-sqlite3";
import { Product } from "../models/Product";
import { DatabaseConnection } from "../database/connection";
import { NotFoundError, ValidationError, DatabaseError } from "../errors/AppError";

export class ProductRepository {
    private db: Database.Database;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    findAll(): Product[] {
        const rows = this.db
            .prepare("SELECT * FROM products WHERE is_active = 1 ORDER BY name ASC")
            .all() as any[];
        return rows.map(row => this.mapToProduct(row));
    }

    findById(id: number): Product{
        const row = this.db
            .prepare("SELECT * FROM products WHERE id = ?")
            .get(id) as any | undefined;

        if (!row) {
            throw new NotFoundError(`Product dengan ID ${id} tidak ditemukan`);
        }
        return this.mapToProduct(row);
    }

    findBySku(sku: string): Product | undefined {
        const row = this.db
            .prepare("SELECT * FROM products WHERE sku = ?")
            .get(sku.toUpperCase()) as any | undefined;

        return row ? this.mapToProduct(row) : undefined;
    }

    /**
     * Product CRUD
     */
    create(data: {
        sku: string;
        name: string;
        categoryId: number;
        price: number;
        stock: number;
        description?: string;
        minStock?: number;
    }): Product {
        try {
            const result = this.db.prepare(
                `INSERT INTO products (sku, name, category_id, price, stock, description, min_stock)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`
            ).run(
                data.sku.toUpperCase(),
                data.name,
                data.categoryId,
                data.price,
                data.stock,
                data.description ?? "",
                data.minStock ?? 5
            );

            return this.findById(result.lastInsertRowid as number);
        } catch (err:any) {
            if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
                throw new ValidationError(`SKU '${data.sku}' sudah digunakan`);
            }
            if (err.code === "SQLITE_CONSTRAINT_FOREIGNKEY"){
                throw new ValidationError(`Category ID ${data.categoryId} tidak ditemukan`);
            }
            throw new DatabaseError("Gagal menyimpan produk", err);
        }
    }
    
    update(id: number, data: {
        name?: string,
        price?: number,
        stock?: number,
        categoryId?: number,
        description?: string,
        minStock?: number,
    }): Product {
        this.findById(id);
        try {
            this.db.prepare(
                `UPDATE products SET
                    name = COALESCE(?, name),
                    price = COALESCE(?, price),
                    stock = COALESCE(?, stock),
                    category_id = COALESCE(?, category_id),
                    description = COALESCE(?, description),
                    min_stock = COALESCE(?, min_stock),
                    updated_at = datetime('now')
                 WHERE id = ?`
            ).run(
                data.name ?? null,
                data.price ?? null,
                data.stock ?? null,
                data.categoryId ?? null,
                data.description ?? null,
                data.minStock ?? null,
                id
            );

            return this.findById(id);
        } catch (err: any) {
            throw new DatabaseError(`Gagal update produk ID ${id}`, err);
        }
    }

    delete(id: number): void {
        this.findById(id);

        this.db.prepare(
            "UPDATE products SET is_active = 0, updated_at = datetime('now') WHERE id = ?"
        ).run(id);
    }

    search(keyword: string): Product[] {
        const rows = this.db.prepare(
            `SELECT * FROM products
            WHERE is_active = 1
            AND (name LIKE ? OR sku LIKE ?)
            ORDER BY name`
        ).all(`%${keyword}%`, `%${keyword}%`) as any[];

        return rows.map(row => this.mapToProduct(row));
    }

    findByCategory(categoryId: number): Product[] {
        const rows = this.db.prepare(
            "SELECT * FROM products WHERE category_id = ? AND is_active = 1"
        ).all(categoryId) as any[];

        return rows.map(row => this.mapToProduct(row));
    }

    /**
     * Produk dengan stok <= batas minimumnya sendiri (kolom min_stock,
     * Topik B) — bukan lagi ambang hardcoded 5.
     */
    findLowStock(): Product[] {
        const rows = this.db.prepare(
            "SELECT * FROM products WHERE stock <= min_stock AND is_active = 1 ORDER BY name"
        ).all() as any[];

        return rows.map(row => this.mapToProduct(row));
    }

    /**
     * Ubah stok dan kembalikan stok sebelum/sesudah — dipakai Service
     * untuk mencatat baris stock_movements tanpa query ulang (Topik B).
     */
    updateStock(id: number, quantityChange: number): { stockBefore: number; stockAfter: number } {
        const product = this.findById(id);
        const newStock = product.stock + quantityChange;

        if (newStock < 0) {
            throw new ValidationError(
                `Stok ${product.name} tidak cukup: tersedia ${product.stock}`
            );
        }

        this.db.prepare(
            "UPDATE products SET stock = ?, updated_at = datetime('now') WHERE id = ? AND is_active = 1"
        ).run(newStock, id);

        return { stockBefore: product.stock, stockAfter: newStock };
    }

    /**
     * Peta id → nama SEMUA produk (termasuk yang sudah di-soft-delete) —
     * untuk melabeli riwayat stock_movements / pembelian lama (Topik B).
     */
    nameMap(): Map<number, string> {
        const rows = this.db.prepare("SELECT id, name FROM products").all() as any[];
        return new Map(rows.map(row => [row.id, row.name]));
    }

    private mapToProduct(row: any): Product {
        const product = new Product(
            row.id,
            row.sku,
            row.name,
            row.price,
            row.stock,
            row.category_id,
            row.description ?? "",
            row.min_stock ?? 5
        );

        if (row.is_active === 0) {
            product.deactivate();
        }

        return product;
    }
}
