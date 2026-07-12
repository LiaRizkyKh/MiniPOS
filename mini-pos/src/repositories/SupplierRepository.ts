import Database from "better-sqlite3";
import { Supplier } from "../models/Supplier";
import { DatabaseConnection } from "../database/connection";
import { NotFoundError, DatabaseError } from "../errors/AppError";

/**
 * SupplierRepository — repository supplier berbasis SQLite
 * (Topik B: Modul Inventory & Supplier). Pola sama dengan ProductRepository:
 * prepared statements, soft delete via is_active.
 */
export class SupplierRepository {
    private db: Database.Database;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    findAll(): Supplier[] {
        const rows = this.db
            .prepare("SELECT * FROM suppliers WHERE is_active = 1 ORDER BY name ASC")
            .all() as any[];
        return rows.map(row => this.mapToSupplier(row));
    }

    findById(id: number): Supplier {
        const row = this.db
            .prepare("SELECT * FROM suppliers WHERE id = ?")
            .get(id) as any | undefined;

        if (!row) {
            throw new NotFoundError(`Supplier dengan ID ${id} tidak ditemukan`);
        }
        return this.mapToSupplier(row);
    }

    /**
     * Hitung jumlah pembelian yang pernah dilakukan ke supplier ini
     * (untuk tabel supplier di frontend).
     */
    countPurchases(supplierId: number): number {
        const row = this.db
            .prepare("SELECT COUNT(*) AS total FROM purchases WHERE supplier_id = ?")
            .get(supplierId) as any;
        return row.total as number;
    }

    create(data: {
        name: string;
        phone: string;
        contactPerson?: string;
        email?: string;
        address?: string;
    }): Supplier {
        try {
            const result = this.db.prepare(
                `INSERT INTO suppliers (name, contact_person, phone, email, address)
                 VALUES (?, ?, ?, ?, ?)`
            ).run(
                data.name,
                data.contactPerson ?? "",
                data.phone,
                data.email ?? "",
                data.address ?? ""
            );

            return this.findById(result.lastInsertRowid as number);
        } catch (err: any) {
            throw new DatabaseError("Gagal menyimpan supplier", err);
        }
    }

    update(id: number, data: {
        name?: string;
        phone?: string;
        contactPerson?: string;
        email?: string;
        address?: string;
    }): Supplier {
        this.findById(id);
        try {
            this.db.prepare(
                `UPDATE suppliers SET
                    name = COALESCE(?, name),
                    contact_person = COALESCE(?, contact_person),
                    phone = COALESCE(?, phone),
                    email = COALESCE(?, email),
                    address = COALESCE(?, address)
                 WHERE id = ?`
            ).run(
                data.name ?? null,
                data.contactPerson ?? null,
                data.phone ?? null,
                data.email ?? null,
                data.address ?? null,
                id
            );

            return this.findById(id);
        } catch (err: any) {
            throw new DatabaseError(`Gagal update supplier ID ${id}`, err);
        }
    }

    /** Soft delete — riwayat pembelian tetap merujuk supplier lama. */
    delete(id: number): void {
        this.findById(id);

        this.db.prepare(
            "UPDATE suppliers SET is_active = 0 WHERE id = ?"
        ).run(id);
    }

    /**
     * Peta id → nama SEMUA supplier (termasuk yang nonaktif) —
     * untuk melabeli riwayat pembelian lama.
     */
    nameMap(): Map<number, string> {
        const rows = this.db.prepare("SELECT id, name FROM suppliers").all() as any[];
        return new Map(rows.map(row => [row.id, row.name]));
    }

    private mapToSupplier(row: any): Supplier {
        const supplier = new Supplier(
            row.id,
            row.name,
            row.phone,
            row.contact_person ?? "",
            row.email ?? "",
            row.address ?? ""
        );

        if (row.is_active === 0) {
            supplier.deactivate();
        }

        return supplier;
    }
}
