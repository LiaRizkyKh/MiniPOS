import { ProductDTO, CategoryDTO } from "../types/dto";
/**
 * ProductView — class yang meng-encapsulate semua DOM manipulation
 * untuk halaman manajemen produk.
 *
 * Prinsip: View HANYA bertanggung jawab untuk rendering dan event capturing.
 * View TIDAK melakukan business logic atau data access.
 */
export declare class ProductView {
    private tableBody;
    private form;
    private searchInput;
    private categorySelect;
    private categoryFilter;
    private messageDiv;
    private editDialog;
    private editForm;
    private editCategorySelect;
    private editMessageDiv;
    private lastProducts;
    private onSave;
    private onUpdate;
    private onDelete;
    private onSearch;
    private onFilterCategory;
    constructor(onSave: (data: any) => void, onUpdate: (id: number, data: any) => void, onDelete: (id: number) => void, onSearch: (keyword: string) => void, onFilterCategory?: (categoryId: number) => void);
    /**
     * Render daftar produk ke tabel.
     * Data berupa DTO (plain JSON dari API), bukan class Model.
     */
    renderProducts(products: ProductDTO[]): void;
    /**
     * Render options kategori di dropdown form dan dropdown filter.
     */
    renderCategories(categories: CategoryDTO[]): void;
    /**
     * Buka popup edit dan isi form dengan data produk.
     */
    openEditDialog(product: ProductDTO): void;
    /**
     * Tutup popup edit (dipanggil saat Batal atau setelah Simpan sukses).
     */
    closeEditDialog(): void;
    /**
     * Pesan error di DALAM dialog (mis. validasi backend gagal),
     * supaya user bisa langsung koreksi tanpa dialog tertutup.
     */
    showEditError(message: string): void;
    /**
     * Highlight baris produk (animasi saat baru ditambahkan).
     */
    highlightRow(productId: number): void;
    /**
     * Tampilkan pesan success.
     */
    showSuccess(message: string): void;
    /**
     * Tampilkan pesan error.
     */
    showError(message: string): void;
    /**
     * Reset form setelah submit.
     */
    resetForm(): void;
    private handleSubmit;
    private bindRowEvents;
    private handleEditSubmit;
    /**
     * Escape HTML untuk mencegah XSS.
     */
    private escapeHtml;
}
//# sourceMappingURL=ProductView.d.ts.map