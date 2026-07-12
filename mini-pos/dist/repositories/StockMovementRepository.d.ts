import { StockMovement, MovementType, MovementReferenceType } from "../models/StockMovement";
/**
 * StockMovementRepository — buku besar (ledger) perubahan stok
 * (Topik B: Modul Inventory & Supplier).
 *
 * Baris movement bersifat append-only: tidak ada update/delete —
 * riwayat stok tidak boleh diubah setelah tercatat.
 */
export declare class StockMovementRepository {
    private db;
    constructor();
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
    }): StockMovement;
    findById(id: number): StockMovement;
    /**
     * Riwayat movement terbaru, bisa difilter per produk dan/atau tipe.
     */
    findRecent(filter?: {
        productId?: number;
        movementType?: string;
        limit?: number;
    }): StockMovement[];
    /** Kartu stok: seluruh riwayat satu produk, urut dari yang terlama. */
    findByProduct(productId: number): StockMovement[];
    private mapToMovement;
}
//# sourceMappingURL=StockMovementRepository.d.ts.map