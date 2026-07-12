import { Supplier } from "../models/Supplier";
/**
 * SupplierRepository — repository supplier berbasis SQLite
 * (Topik B: Modul Inventory & Supplier). Pola sama dengan ProductRepository:
 * prepared statements, soft delete via is_active.
 */
export declare class SupplierRepository {
    private db;
    constructor();
    findAll(): Supplier[];
    findById(id: number): Supplier;
    /**
     * Hitung jumlah pembelian yang pernah dilakukan ke supplier ini
     * (untuk tabel supplier di frontend).
     */
    countPurchases(supplierId: number): number;
    create(data: {
        name: string;
        phone: string;
        contactPerson?: string;
        email?: string;
        address?: string;
    }): Supplier;
    update(id: number, data: {
        name?: string;
        phone?: string;
        contactPerson?: string;
        email?: string;
        address?: string;
    }): Supplier;
    /** Soft delete — riwayat pembelian tetap merujuk supplier lama. */
    delete(id: number): void;
    /**
     * Peta id → nama SEMUA supplier (termasuk yang nonaktif) —
     * untuk melabeli riwayat pembelian lama.
     */
    nameMap(): Map<number, string>;
    private mapToSupplier;
}
//# sourceMappingURL=SupplierRepository.d.ts.map