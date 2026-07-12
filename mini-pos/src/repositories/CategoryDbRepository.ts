import Database from "better-sqlite3";
import { Category } from "../models/Category";
import { DatabaseConnection } from "../database/connection";
import { NotFoundError, ValidationError, DatabaseError } from "../errors/AppError";

/**
 * CategoryDbRepository — repository kategori berbasis SQLite.
 * (Pengganti CategoryRepository in-memory dari praktikum awal.)
 */
export class CategoryDbRepository {
    private db: Database.Database;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    findAll(): Category[] {
        const rows = this.db
            .prepare("SELECT * FROM categories ORDER BY name ASC")
            .all() as any[];
        return rows.map(row => this.mapToCategory(row));
    }

    findById(id: number): Category {
        const row = this.db
            .prepare("SELECT * FROM categories WHERE id = ?")
            .get(id) as any | undefined;

        if (!row) {
            throw new NotFoundError(`Kategori dengan ID ${id} tidak ditemukan`);
        }
        return this.mapToCategory(row);
    }

    /**
     * Hitung jumlah produk aktif per kategori (untuk tabel kategori).
     */
    countProducts(categoryId: number): number {
        const row = this.db
            .prepare("SELECT COUNT(*) AS total FROM products WHERE category_id = ? AND is_active = 1")
            .get(categoryId) as any;
        return row.total as number;
    }

    create(data: { name: string; description?: string }): Category {
        try {
            const result = this.db
                .prepare("INSERT INTO categories (name, description) VALUES (?, ?)")
                .run(data.name, data.description ?? "");

            return this.findById(result.lastInsertRowid as number);
        } catch (err: any) {
            throw new DatabaseError("Gagal menyimpan kategori", err);
        }
    }

    update(id: number, data: { name?: string; description?: string }): Category {
        this.findById(id);
        try {
            this.db.prepare(
                `UPDATE categories SET
                    name = COALESCE(?, name),
                    description = COALESCE(?, description)
                 WHERE id = ?`
            ).run(data.name ?? null, data.description ?? null, id);

            return this.findById(id);
        } catch (err: any) {
            throw new DatabaseError(`Gagal update kategori ID ${id}`, err);
        }
    }

    delete(id: number): void {
        this.findById(id);

        const count = this.countProducts(id);
        if (count > 0) {
            throw new ValidationError(
                `Kategori tidak bisa dihapus — masih ada ${count} produk di dalamnya`
            );
        }

        this.db.prepare("DELETE FROM categories WHERE id = ?").run(id);
    }

    private mapToCategory(row: any): Category {
        return new Category(row.id, row.name, row.description ?? "");
    }
}
