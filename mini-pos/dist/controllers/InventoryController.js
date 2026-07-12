"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryController = void 0;
const InventoryView_1 = require("../views/InventoryView");
const session_1 = require("../utils/session");
/**
 * InventoryController — menghubungkan InventoryView ↔ Backend API
 * (Topik B: Modul Inventory & Supplier).
 *
 * Semua business logic (validasi, transaksi atomik, pencatatan ledger)
 * ada di InventoryService backend — controller hanya meneruskan data.
 */
class InventoryController {
    view;
    api;
    // State filter ledger
    movementFilter = { productId: 0, type: "" };
    constructor(api) {
        this.api = api;
        this.view = new InventoryView_1.InventoryView((data) => this.handleCreatePurchase(data), (data) => this.handleAdjust(data), (filter) => {
            this.movementFilter = filter;
            this.loadMovements();
        });
        this.loadAll();
    }
    async loadAll() {
        await Promise.all([
            this.loadProducts(),
            this.loadSuppliers(),
            this.loadLowStock(),
            this.loadPurchases(),
            this.loadMovements(),
            this.loadValuation(),
        ]);
    }
    async handleCreatePurchase(data) {
        const user = (0, session_1.getCurrentUser)();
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
            this.view.showSuccess(`Pembelian ${result.data.code} tersimpan — ${result.data.totalQuantity} unit masuk ke stok.`);
        }
        else {
            this.view.showError(result.error ?? "Gagal menyimpan pembelian.");
        }
    }
    async handleAdjust(data) {
        const user = (0, session_1.getCurrentUser)();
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
            this.view.showSuccess(`Stok disesuaikan: ${result.data.stockBefore} → ${result.data.stockAfter}.`);
        }
        else {
            // Error validasi tampil DI DALAM dialog, dialog tetap terbuka
            this.view.showAdjustError(result.error ?? "Gagal menyesuaikan stok.");
        }
    }
    async loadProducts() {
        const result = await this.api.productGetAll();
        if (result.success && result.data) {
            this.view.renderProductOptions(result.data);
        }
    }
    async loadSuppliers() {
        const result = await this.api.supplierGetAll();
        if (result.success && result.data) {
            this.view.renderSupplierOptions(result.data);
        }
    }
    async loadLowStock() {
        const result = await this.api.inventoryLowStock();
        if (result.success && result.data) {
            this.view.renderLowStock(result.data);
        }
        else {
            this.view.showError(result.error ?? "Gagal memuat daftar low stock.");
        }
    }
    async loadPurchases() {
        const result = await this.api.purchaseGetAll();
        if (result.success && result.data) {
            this.view.renderPurchases(result.data);
        }
        else {
            this.view.showError(result.error ?? "Gagal memuat riwayat pembelian.");
        }
    }
    async loadValuation() {
        const result = await this.api.inventoryValuation();
        if (result.success && result.data) {
            this.view.renderValuation(result.data);
        }
        else {
            this.view.showError(result.error ?? "Gagal memuat nilai inventori.");
        }
    }
    async loadMovements() {
        const result = await this.api.stockMovementGetAll({
            productId: this.movementFilter.productId,
            type: this.movementFilter.type,
            limit: 100,
        });
        if (result.success && result.data) {
            this.view.renderMovements(result.data);
        }
        else {
            this.view.showError(result.error ?? "Gagal memuat pergerakan stok.");
        }
    }
}
exports.InventoryController = InventoryController;
//# sourceMappingURL=InventoryController.js.map