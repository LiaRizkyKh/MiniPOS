import { SupplierView, SupplierFormData } from "../views/SupplierView";
import { BrowserAPI } from "../utils/BrowserAPI";

/**
 * SupplierController — menghubungkan SupplierView ↔ Backend API
 * (Topik B: Modul Inventory & Supplier). Pola sama dengan CategoryController.
 */
export class SupplierController {
    private view: SupplierView;
    private api: BrowserAPI;

    constructor(api: BrowserAPI) {
        this.api = api;

        this.view = new SupplierView(
            (data) => this.handleSave(data),
            (id) => this.handleDelete(id)
        );

        this.loadSuppliers();
    }

    private async handleSave(data: SupplierFormData): Promise<void> {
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
        } else {
            this.view.showError(result.error ?? "Gagal menyimpan supplier.");
        }
    }

    private async handleDelete(id: number): Promise<void> {
        const result = await this.api.supplierDelete(id);

        if (result.success) {
            await this.loadSuppliers();
            this.view.showSuccess("Supplier dinonaktifkan.");
        } else {
            this.view.showError(result.error ?? "Gagal menghapus supplier.");
        }
    }

    private async loadSuppliers(): Promise<void> {
        const result = await this.api.supplierGetAll();
        if (result.success && result.data) {
            this.view.renderSuppliers(result.data);
        } else {
            this.view.showError(result.error ?? "Gagal memuat supplier.");
        }
    }
}
