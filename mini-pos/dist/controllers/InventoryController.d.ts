import { BrowserAPI } from "../utils/BrowserAPI";
/**
 * InventoryController — menghubungkan InventoryView ↔ Backend API
 * (Topik B: Modul Inventory & Supplier).
 *
 * Semua business logic (validasi, transaksi atomik, pencatatan ledger)
 * ada di InventoryService backend — controller hanya meneruskan data.
 */
export declare class InventoryController {
    private view;
    private api;
    private movementFilter;
    constructor(api: BrowserAPI);
    private loadAll;
    private handleCreatePurchase;
    private handleAdjust;
    private loadProducts;
    private loadSuppliers;
    private loadLowStock;
    private loadPurchases;
    private loadValuation;
    private loadMovements;
}
//# sourceMappingURL=InventoryController.d.ts.map