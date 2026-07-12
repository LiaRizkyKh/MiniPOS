import { Purchase, PurchaseDetail } from "../models/Purchase";
/**
 * PurchaseRepository — repository pembelian / penerimaan stok
 * (Topik B: Modul Inventory & Supplier). Pola sama dengan
 * TransactionRepository: header + details disimpan bersama.
 *
 * Catatan: create() TIDAK membuka db.transaction sendiri — ia dipanggil
 * dari dalam db.transaction() milik InventoryService.receiveStock()
 * bersama update stok + pencatatan stock_movements (satu unit atomik).
 */
export declare class PurchaseRepository {
    private db;
    constructor();
    create(purchaseCode: string, supplierId: number, userId: number, items: PurchaseDetail[], totalCost: number, note: string): Purchase;
    findById(id: number): Purchase;
    findAll(): Purchase[];
    findBySupplier(supplierId: number): Purchase[];
    /**
     * Nomor urut pembelian pada tanggal tertentu (kalender WIB) — untuk
     * membuat purchase_code berformat PO-YYYYMMDD-XXXX.
     */
    countByDate(dateYmd: string): number;
}
//# sourceMappingURL=PurchaseRepository.d.ts.map