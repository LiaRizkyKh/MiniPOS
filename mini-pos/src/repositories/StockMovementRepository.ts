import Database from "better-sqlite3";
import { DatabaseConnection } from "../database/connection";
import { DatabaseError, NotFoundError } from "../errors/AppError";
import { StockMovement, MovementType, MovementReferenceType } from "../models/StockMovement";
import { parseDbDate } from "../utils/datetime";

/**
 * StockMovementRepository — buku besar (ledger) perubahan stok
 * (Topik B: Modul Inventory & Supplier).
 *
 * Baris movement bersifat append-only: tidak ada update/delete —
 * riwayat stok tidak boleh diubah setelah tercatat.
 */
export class StockMovementRepository {
    private db: Database.Database;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    /**
     * Catat satu movement. WAJIB dipanggil dari dalam db.transaction()
     * yang sama dengan perubahan stok produknya (lihat TransactionService
     * dan InventoryService) supaya atomik.
     */
    create(data: {
        productId: number;
        movementType: MovementType;
        quantityChange: number;
        stockBefore: number;
        stockAfter: number;
        referenceType: MovementReferenceType;
        referenceCode?: string;
        note?: string;
        userId?: number | null;
    }): StockMovement {
        try {
            const result = this.db.prepare(
                `INSERT INTO stock_movements (
                    product_id,
                    movement_type,
                    quantity_change,
                    stock_before,
                    stock_after,
                    reference_type,
                    reference_code,
                    note,
                    user_id
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
            ).run(
                data.productId,
                data.movementType,
                data.quantityChange,
                data.stockBefore,
                data.stockAfter,
                data.referenceType,
                data.referenceCode ?? "",
                data.note ?? "",
                data.userId ?? null
            );

            return this.findById(result.lastInsertRowid as number);
        } catch (err: any) {
            throw new DatabaseError("Gagal mencatat pergerakan stok", err);
        }
    }

    findById(id: number): StockMovement {
        const row = this.db.prepare(
            "SELECT * FROM stock_movements WHERE id = ?"
        ).get(id) as any | undefined;

        if (!row) {
            throw new NotFoundError(`Pergerakan stok #${id} tidak ditemukan`);
        }
        return this.mapToMovement(row);
    }

    /**
     * Riwayat movement terbaru, bisa difilter per produk dan/atau tipe.
     */
    findRecent(filter: {
        productId?: number;
        movementType?: string;
        limit?: number;
    } = {}): StockMovement[] {
        const conditions: string[] = [];
        const params: any[] = [];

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

        const rows = this.db.prepare(
            `SELECT * FROM stock_movements ${where}
             ORDER BY created_at DESC, id DESC
             LIMIT ?`
        ).all(...params, limit) as any[];

        return rows.map(row => this.mapToMovement(row));
    }

    /** Kartu stok: seluruh riwayat satu produk, urut dari yang terlama. */
    findByProduct(productId: number): StockMovement[] {
        const rows = this.db.prepare(
            "SELECT * FROM stock_movements WHERE product_id = ? ORDER BY created_at ASC, id ASC"
        ).all(productId) as any[];

        return rows.map(row => this.mapToMovement(row));
    }

    private mapToMovement(row: any): StockMovement {
        return new StockMovement(
            row.id,
            row.product_id,
            row.movement_type as MovementType,
            row.quantity_change,
            row.stock_before,
            row.stock_after,
            row.reference_type as MovementReferenceType,
            row.reference_code ?? "",
            row.note ?? "",
            row.user_id ?? null,
            parseDbDate(row.created_at)
        );
    }
}
