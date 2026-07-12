import { InventoryView, PurchaseFormData, AdjustFormData, MovementFilter } from "../views/InventoryView";
import { BrowserAPI } from "../utils/BrowserAPI";
import { getCurrentUser } from "../utils/session";

/**
 * InventoryController — menghubungkan InventoryView ↔ Backend API
 * (Topik B: Modul Inventory & Supplier).
 *
 * Semua business logic (validasi, transaksi atomik, pencatatan ledger)
 * ada di InventoryService backend — controller hanya meneruskan data.
 */
export class InventoryController {
    private view: InventoryView;
    private api: BrowserAPI;

    // State filter ledger
    private movementFilter: MovementFilter = { productId: 0, type: "" };

    constructor(api: BrowserAPI) {
        this.api = api;

        this.view = new InventoryView(
            (data) => this.handleCreatePurchase(data),
            (data) => this.handleAdjust(data),
            (filter) => {
                this.movementFilter = filter;
                this.loadMovements();
            }
        );

        this.loadAll();
    }

    private async loadAll(): Promise<void> {
        await Promise.all([
            this.loadProducts(),
            this.loadSuppliers(),
            this.loadLowStock(),
            this.loadPurchases(),
            this.loadMovements(),
            this.loadValuation(),
        ]);
    }

    private async handleCreatePurchase(data: PurchaseFormData): Promise<void> {
        const user = getCurrentUser();
        if (!user) {
            this.view.showError("Sesi berakhir — silakan login ulang.");
            return;
        }

        const result = await this.api.purchaseCreate({
            userId: user.id,
            supplierId: data.supplierId,
            items: data.items,
            note: data.note,
        });

        if (result.success && result.data) {
            this.view.resetPurchaseForm();
            await this.loadAll();
            this.view.showSuccess(
                `Pembelian ${result.data.code} tersimpan — ${result.data.totalQuantity} unit masuk ke stok.`
            );
        } else {
            this.view.showError(result.error ?? "Gagal menyimpan pembelian.");
        }
    }

    private async handleAdjust(data: AdjustFormData): Promise<void> {
        const user = getCurrentUser();
        if (!user) {
            this.view.showAdjustError("Sesi berakhir — silakan login ulang.");
            return;
        }

        const result = await this.api.inventoryAdjust({
            userId: user.id,
            productId: data.productId,
            newStock: data.newStock,
            note: data.note,
        });

        if (result.success && result.data) {
            // Simpan sukses → dialog ditutup
            this.view.closeAdjustDialog();
            await this.loadAll();
            this.view.showSuccess(
                `Stok disesuaikan: ${result.data.stockBefore} → ${result.data.stockAfter}.`
            );
        } else {
            // Error validasi tampil DI DALAM dialog, dialog tetap terbuka
            this.view.showAdjustError(result.error ?? "Gagal menyesuaikan stok.");
        }
    }

    private async loadProducts(): Promise<void> {
        const result = await this.api.productGetAll();
        if (result.success && result.data) {
            this.view.renderProductOptions(result.data);
        }
    }

    private async loadSuppliers(): Promise<void> {
        const result = await this.api.supplierGetAll();
        if (result.success && result.data) {
            this.view.renderSupplierOptions(result.data);
        }
    }

    private async loadLowStock(): Promise<void> {
        const result = await this.api.inventoryLowStock();
        if (result.success && result.data) {
            this.view.renderLowStock(result.data);
        } else {
            this.view.showError(result.error ?? "Gagal memuat daftar low stock.");
        }
    }

    private async loadPurchases(): Promise<void> {
        const result = await this.api.purchaseGetAll();
        if (result.success && result.data) {
            this.view.renderPurchases(result.data);
        } else {
            this.view.showError(result.error ?? "Gagal memuat riwayat pembelian.");
        }
    }

    private async loadValuation(): Promise<void> {
        const result = await this.api.inventoryValuation();
        if (result.success && result.data) {
            this.view.renderValuation(result.data);
        } else {
            this.view.showError(result.error ?? "Gagal memuat nilai inventori.");
        }
    }

    private async loadMovements(): Promise<void> {
        const result = await this.api.stockMovementGetAll({
            productId: this.movementFilter.productId,
            type: this.movementFilter.type,
            limit: 100,
        });
        if (result.success && result.data) {
            this.view.renderMovements(result.data);
        } else {
            this.view.showError(result.error ?? "Gagal memuat pergerakan stok.");
        }
    }
}
