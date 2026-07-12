import { ProductView } from "../views/ProductView";
import { BrowserAPI } from "../utils/BrowserAPI";
import { getCurrentUser } from "../utils/session";

/**
 * ProductController — menghubungkan ProductView ↔ Backend API.
 *
 * View menangkap event → Controller memanggil API → hasil (data/error)
 * dikembalikan ke View untuk dirender. Error validasi dari Backend
 * (mis. SKU duplikat, kategori tidak ada) tampil apa adanya di alert box.
 */
export class ProductController {
    private view: ProductView;
    private api: BrowserAPI;

    // State filter gabungan: keyword + kategori
    private keyword = "";
    private categoryId = 0;

    constructor(api: BrowserAPI) {
        this.api = api;

        this.view = new ProductView(
            (data) => this.handleSave(data),
            (id, data) => this.handleUpdate(id, data),
            (id) => this.handleDelete(id),
            (keyword) => {
                this.keyword = keyword;
                this.loadProducts();
            },
            (categoryId) => {
                this.categoryId = categoryId;
                this.loadProducts();
            }
        );

        this.loadCategories();
        this.loadProducts();
    }

    private async handleSave(data: any): Promise<void> {
        // userId ikut dikirim agar stok awal produk tercatat di ledger
        // stock_movements atas nama user yang login (Topik B)
        const result = await this.api.productCreate({ ...data, userId: getCurrentUser()?.id });

        if (result.success && result.data) {
            this.view.showSuccess(`Produk "${result.data.name}" disimpan ke Server!`);
            this.view.resetForm();
            await this.loadProducts();
            this.view.highlightRow(result.data.id);
        } else {
            // Pesan validasi Backend tampil persis di kotak alert View
            this.view.showError(result.error ?? "Peladen merespon gagal tanpa pesan.");
        }
    }

    private async handleUpdate(id: number, data: any): Promise<void> {
        const result = await this.api.productUpdate(id, { ...data, userId: getCurrentUser()?.id });

        if (result.success && result.data) {
            // Simpan sukses → dialog ditutup
            this.view.closeEditDialog();
            this.view.showSuccess(`Produk "${result.data.name}" diperbarui.`);
            await this.loadProducts();
            this.view.highlightRow(id);
        } else {
            // Error validasi tampil DI DALAM dialog, dialog tetap terbuka
            this.view.showEditError(result.error ?? "Gagal memperbarui produk.");
        }
    }

    private async handleDelete(id: number): Promise<void> {
        const result = await this.api.productDelete(id);

        if (result.success) {
            this.view.showSuccess(`Produk #${id} dihapus dari Server.`);
            await this.loadProducts();
        } else {
            this.view.showError(result.error ?? "Gagal menghapus produk.");
        }
    }

    private async loadProducts(): Promise<void> {
        const result = await this.api.productGetAll(this.keyword, this.categoryId);
        if (result.success && result.data) {
            this.view.renderProducts(result.data);
        } else {
            this.view.showError(result.error ?? "Gagal memuat produk.");
        }
    }

    private async loadCategories(): Promise<void> {
        const result = await this.api.categoryGetAll();
        if (result.success && result.data) {
            this.view.renderCategories(result.data);
        }
    }
}
