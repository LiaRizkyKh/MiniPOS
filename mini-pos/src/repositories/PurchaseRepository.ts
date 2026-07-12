import Database from "better-sqlite3";
import { DatabaseConnection } from "../database/connection";
import { DatabaseError, NotFoundError } from "../errors/AppError";
import { Purchase, PurchaseDetail } from "../models/Purchase";
import { parseDbDate } from "../utils/datetime";

/**
 * PurchaseRepository — repository pembelian / penerimaan stok
 * (Topik B: Modul Inventory & Supplier). Pola sama dengan
 * TransactionRepository: header + details disimpan bersama.
 *
 * Catatan: create() TIDAK membuka db.transaction sendiri — ia dipanggil
 * dari dalam db.transaction() milik InventoryService.receiveStock()
 * bersama update stok + pencatatan stock_movements (satu unit atomik).
 */
export class PurchaseRepository {
    private db: Database.Database;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    create(
        purchaseCode: string,
        supplierId: number,
        userId: number,
        items: PurchaseDetail[],
        totalCost: number,
        note: string
    ): Purchase {
        const insertPurchase = this.db.prepare(
            `INSERT INTO purchases (purchase_code, supplier_id, user_id, total_cost, note)
             VALUES (?, ?, ?, ?, ?)`
        );

        const insertDetail = this.db.prepare(
            `INSERT INTO purchase_details (
                purchase_id,
                product_id,
                product_name,
                unit_cost,
                quantity,
                subtotal
            ) VALUES (?, ?, ?, ?, ?, ?)`
        );

        try {
            const result = insertPurchase.run(purchaseCode, supplierId, userId, totalCost, note);
            const purchaseId = result.lastInsertRowid as number;

            for (const item of items) {
                insertDetail.run(
                    purchaseId,
                    item.productId,
                    item.productName,
                    item.unitCost,
                    item.quantity,
                    item.subtotal
                );
            }

            return this.findById(purchaseId);
        } catch (err: any) {
            throw new DatabaseError("Gagal menyimpan pembelian", err);
        }
    }

    findById(id: number): Purchase {
        const row = this.db.prepare(
            "SELECT * FROM purchases WHERE id = ?"
        ).get(id) as any | undefined;

        if (!row) {
            throw new NotFoundError(`Pembelian #${id} tidak ditemukan`);
        }

        const details = this.db.prepare(
            "SELECT * FROM purchase_details WHERE purchase_id = ?"
        ).all(id) as any[];

        const items: PurchaseDetail[] = details.map((detail) => ({
            productId: detail.product_id,
            productName: detail.product_name,
            unitCost: detail.unit_cost,
            quantity: detail.quantity,
            subtotal: detail.subtotal,
        }));

        return new Purchase(
            row.id,
            row.purchase_code,
            row.supplier_id,
            row.user_id,
            items,
            row.total_cost,
            row.note ?? "",
            parseDbDate(row.purchase_date)
        );
    }

    findAll(): Purchase[] {
        const rows = this.db.prepare(
            "SELECT id FROM purchases ORDER BY purchase_date DESC, id DESC"
        ).all() as any[];

        return rows.map((row) => this.findById(row.id));
    }

    findBySupplier(supplierId: number): Purchase[] {
        const rows = this.db.prepare(
            "SELECT id FROM purchases WHERE supplier_id = ? ORDER BY purchase_date DESC, id DESC"
        ).all(supplierId) as any[];

        return rows.map((row) => this.findById(row.id));
    }

    /**
     * Nomor urut pembelian pada tanggal tertentu (kalender WIB) — untuk
     * membuat purchase_code berformat PO-YYYYMMDD-XXXX.
     */
    countByDate(dateYmd: string): number {
        const row = this.db.prepare(
            "SELECT COUNT(*) AS total FROM purchases WHERE date(purchase_date, '+7 hours') = ?"
        ).get(dateYmd) as any;
        return row.total as number;
    }
}
