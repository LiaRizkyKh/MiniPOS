"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierController = void 0;
const SupplierView_1 = require("../views/SupplierView");
/**
 * SupplierController — menghubungkan SupplierView ↔ Backend API
 * (Topik B: Modul Inventory & Supplier). Pola sama dengan CategoryController.
 */
class SupplierController {
    view;
    api;
    constructor(api) {
        this.api = api;
        this.view = new SupplierView_1.SupplierView((data) => this.handleSave(data), (id) => this.handleDelete(id));
        this.loadSuppliers();
    }
    async handleSave(data) {
        const payload = {
            name: data.name,
            contactPerson: data.contactPerson,
            phone: data.phone,
            email: data.email,
            address: data.address,
        };
        const result = data.id === null
            ? await this.api.supplierCreate(payload)
            : await this.api.supplierUpdate(data.id, payload);
        if (result.success && result.data) {
            const verb = data.id === null ? "ditambahkan" : "diperbarui";
            this.view.resetForm();
            await this.loadSuppliers();
            this.view.highlightRow(result.data.id);
            this.view.showSuccess(`Supplier "${result.data.name}" ${verb}.`);
        }
        else {
            this.view.showError(result.error ?? "Gagal menyimpan supplier.");
        }
    }
    async handleDelete(id) {
        const result = await this.api.supplierDelete(id);
        if (result.success) {
            await this.loadSuppliers();
            this.view.showSuccess("Supplier dinonaktifkan.");
        }
        else {
            this.view.showError(result.error ?? "Gagal menghapus supplier.");
        }
    }
    async loadSuppliers() {
        const result = await this.api.supplierGetAll();
        if (result.success && result.data) {
            this.view.renderSuppliers(result.data);
        }
        else {
            this.view.showError(result.error ?? "Gagal memuat supplier.");
        }
    }
}
exports.SupplierController = SupplierController;
//# sourceMappingURL=SupplierController.js.map