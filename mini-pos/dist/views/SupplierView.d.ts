import { SupplierDTO } from "../types/dto";
/** Data yang dikirim View ke callback onSave. id null = tambah baru. */
export interface SupplierFormData {
    id: number | null;
    name: string;
    contactPerson: string;
    phone: string;
    email: string;
    address: string;
}
/**
 * SupplierView — meng-encapsulate DOM manipulation halaman manajemen
 * supplier (Topik B: Modul Inventory & Supplier).
 *
 * Pattern sama dengan CategoryView: View menerima callback,
 * rendering via class, tanpa business logic.
 */
export declare class SupplierView {
    private tableBody;
    private form;
    private idInput;
    private formSummary;
    private formContainer;
    private messageDiv;
    private onSave;
    private onDelete;
    constructor(onSave: (data: SupplierFormData) => void, onDelete: (id: number) => void);
    renderSuppliers(suppliers: SupplierDTO[]): void;
    /**
     * Isi form dengan data supplier untuk mode edit.
     */
    fillForm(supplier: SupplierDTO): void;
    resetForm(): void;
    highlightRow(supplierId: number): void;
    showSuccess(message: string): void;
    showError(message: string): void;
    private handleSubmit;
    private bindRowEvents;
    private escapeHtml;
}
//# sourceMappingURL=SupplierView.d.ts.map