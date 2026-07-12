import { CategoryDTO } from "../types/dto";
/** Data yang dikirim View ke callback onSave. id null = tambah baru. */
export interface CategoryFormData {
    id: number | null;
    name: string;
    description: string;
}
/**
 * CategoryView — meng-encapsulate DOM manipulation untuk halaman
 * manajemen kategori (Tugas Take-Home Praktikum 08).
 *
 * Pattern sama dengan ProductView: View menerima callback,
 * rendering via class, tanpa business logic.
 */
export declare class CategoryView {
    private tableBody;
    private form;
    private idInput;
    private formSummary;
    private formContainer;
    private messageDiv;
    private onSave;
    private onDelete;
    constructor(onSave: (data: CategoryFormData) => void, onDelete: (id: number) => void);
    /**
     * Render tabel kategori (nama, deskripsi, jumlah produk).
     * productCount sudah dihitung backend dan dikirim di dalam DTO.
     */
    renderCategories(categories: CategoryDTO[]): void;
    /**
     * Isi form dengan data kategori untuk mode edit.
     */
    fillForm(category: CategoryDTO): void;
    /**
     * Reset form dan kembali ke mode tambah.
     */
    resetForm(): void;
    /**
     * Highlight baris kategori (animasi saat baru ditambahkan/diedit).
     */
    highlightRow(categoryId: number): void;
    showSuccess(message: string): void;
    showError(message: string): void;
    private handleSubmit;
    private bindRowEvents;
    private escapeHtml;
}
//# sourceMappingURL=CategoryView.d.ts.map