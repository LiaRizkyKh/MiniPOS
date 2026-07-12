import { CategoryView } from "../views/CategoryView";
import { BrowserAPI } from "../utils/BrowserAPI";

/**
 * CategoryController — menghubungkan CategoryView ↔ Backend API.
 */
export class CategoryController {
    private view: CategoryView;
    private api: BrowserAPI;

    constructor(api: BrowserAPI) {
        this.api = api;

        this.view = new CategoryView(
            (data) => this.handleSave(data),
            (id) => this.handleDelete(id)
        );

        this.loadCategories();
    }

    private async handleSave(data: {
        id: number | null;
        name: string;
        description: string;
    }): Promise<void> {
        const result = data.id === null
            ? await this.api.categoryCreate({ name: data.name, description: data.description })
            : await this.api.categoryUpdate(data.id, { name: data.name, description: data.description });

        if (result.success && result.data) {
            const verb = data.id === null ? "ditambahkan" : "diperbarui";
            this.view.resetForm();
            await this.loadCategories();
            this.view.highlightRow(result.data.id);
            this.view.showSuccess(`Kategori "${result.data.name}" ${verb}.`);
        } else {
            this.view.showError(result.error ?? "Gagal menyimpan kategori.");
        }
    }

    private async handleDelete(id: number): Promise<void> {
        const result = await this.api.categoryDelete(id);

        if (result.success) {
            await this.loadCategories();
            this.view.showSuccess("Kategori dihapus.");
        } else {
            // Contoh: "Kategori tidak bisa dihapus — masih ada N produk"
            this.view.showError(result.error ?? "Gagal menghapus kategori.");
        }
    }

    private async loadCategories(): Promise<void> {
        const result = await this.api.categoryGetAll();
        if (result.success && result.data) {
            this.view.renderCategories(result.data);
        } else {
            this.view.showError(result.error ?? "Gagal memuat kategori.");
        }
    }
}
