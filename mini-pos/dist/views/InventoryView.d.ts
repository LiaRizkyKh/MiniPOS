import { ProductDTO, SupplierDTO, PurchaseDTO, StockMovementDTO, StockValuationDTO } from "../types/dto";
/** Data penerimaan stok yang dikirim View ke callback onCreatePurchase. */
export interface PurchaseFormData {
    supplierId: number;
    items: {
        productId: number;
        quantity: number;
        unitCost: number;
    }[];
    note: string;
}
/** Data penyesuaian stok yang dikirim View ke callback onAdjust. */
export interface AdjustFormData {
    productId: number;
    newStock: number;
    note: string;
}
/** Filter riwayat pergerakan stok. */
export interface MovementFilter {
    productId: number;
    type: string;
}
/**
 * InventoryView — meng-encapsulate DOM manipulation halaman Inventori
 * (Topik B): low stock alert, form penerimaan stok (pembelian),
 * riwayat pembelian, ledger pergerakan stok, dan dialog penyesuaian.
 *
 * Pattern sama dengan ProductView: View menerima callback dari Controller,
 * tanpa business logic dan tanpa akses API.
 */
export declare class InventoryView {
    private messageDiv;
    private lowStockBody;
    private purchaseContainer;
    private purchaseForm;
    private supplierSelect;
    private itemsContainer;
    private totalSpan;
    private purchaseBody;
    private movementBody;
    private movementProductFilter;
    private movementTypeFilter;
    private adjustDialog;
    private adjustForm;
    private adjustMessageDiv;
    private products;
    private onCreatePurchase;
    private onAdjust;
    private onFilterMovements;
    constructor(onCreatePurchase: (data: PurchaseFormData) => void, onAdjust: (data: AdjustFormData) => void, onFilterMovements: (filter: MovementFilter) => void);
    renderSupplierOptions(suppliers: SupplierDTO[]): void;
    renderProductOptions(products: ProductDTO[]): void;
    renderLowStock(products: ProductDTO[]): void;
    renderValuation(valuation: StockValuationDTO): void;
    renderPurchases(purchases: PurchaseDTO[]): void;
    renderMovements(movements: StockMovementDTO[]): void;
    /** Buka form pembelian dengan satu item produk sudah terpilih (tombol Restock). */
    openPurchaseFormFor(productId: number): void;
    resetPurchaseForm(): void;
    openAdjustDialog(product: ProductDTO): void;
    closeAdjustDialog(): void;
    /** Pesan error di DALAM dialog penyesuaian (dialog tetap terbuka). */
    showAdjustError(message: string): void;
    showSuccess(message: string): void;
    showError(message: string): void;
    private addItemRow;
    private productOptionsHtml;
    private updateTotal;
    private handlePurchaseSubmit;
    private handleAdjustSubmit;
    private movementBadge;
    private escapeHtml;
}
//# sourceMappingURL=InventoryView.d.ts.map