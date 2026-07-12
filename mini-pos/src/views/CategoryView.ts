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
export class CategoryView {
    private tableBody: HTMLTableSectionElement;
    private form: HTMLFormElement;
    private idInput: HTMLInputElement;
    private formSummary: HTMLElement;
    private formContainer: HTMLDetailsElement;
    private messageDiv: HTMLElement;

    private onSave: (data: CategoryFormData) => void;
    private onDelete: (id: number) => void;

    constructor(
        onSave: (data: CategoryFormData) => void,
        onDelete: (id: number) => void
    ) {
        this.onSave = onSave;
        this.onDelete = onDelete;

        this.tableBody = document.querySelector("#category-table-body")!;
        this.form = document.querySelector("#category-form")!;
        this.idInput = document.querySelector("#category-id")!;
        this.formSummary = document.querySelector("#category-form-summary")!;
        this.formContainer = document.querySelector("#category-form-container")!;
        this.messageDiv = document.querySelector("#category-message")!;

        this.form.addEventListener("submit", (e) => this.handleSubmit(e));
        this.form.addEventListener("reset", () => {
            // Kembali ke mode "tambah" saat form di-reset manual
            this.idInput.value = "";
            this.formSummary.textContent = "Tambah Kategori Baru";
        });
    }

    /**
     * Render tabel kategori (nama, deskripsi, jumlah produk).
     * productCount sudah dihitung backend dan dikirim di dalam DTO.
     */
    renderCategories(categories: CategoryDTO[]): void {
        if (categories.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center;">
                        Belum ada kategori
                    </td>
                </tr>
            `;
            return;
        }

        this.tableBody.innerHTML = categories.map(c => `
            <tr data-category-id="${c.id}">
                <td>${this.escapeHtml(c.name)}</td>
                <td>${this.escapeHtml(c.description || "-")}</td>
                <td>${c.productCount}</td>
                <td>
                    <div class="grid" style="gap: 0.5rem;">
                        <button class="btn-edit outline" data-id="${c.id}">
                            Edit
                        </button>
                        <button class="btn-delete outline secondary" data-id="${c.id}">
                            Hapus
                        </button>
                    </div>
                </td>
            </tr>
        `).join("");

        this.bindRowEvents(categories);
    }

    /**
     * Isi form dengan data kategori untuk mode edit.
     */
    fillForm(category: CategoryDTO): void {
        this.idInput.value = String(category.id);
        (this.form.elements.namedItem("name") as HTMLInputElement).value = category.name;
        (this.form.elements.namedItem("description") as HTMLTextAreaElement).value =
            category.description;
        this.formSummary.textContent = `Edit Kategori: ${category.name}`;
        this.formContainer.open = true;
        this.form.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    /**
     * Reset form dan kembali ke mode tambah.
     */
    resetForm(): void {
        this.form.reset();
        this.idInput.value = "";
        this.formSummary.textContent = "Tambah Kategori Baru";
    }

    /**
     * Highlight baris kategori (animasi saat baru ditambahkan/diedit).
     */
    highlightRow(categoryId: number): void {
        const row = this.tableBody.querySelector(`tr[data-category-id="${categoryId}"]`);
        row?.classList.add("row-highlight");
    }

    showSuccess(message: string): void {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.setAttribute("role", "alert");

        setTimeout(() => {
            this.messageDiv.style.display = "none";
        }, 3_000);
    }

    showError(message: string): void {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.style.color = "var(--pico-color-red-500, red)";

        setTimeout(() => {
            this.messageDiv.style.display = "none";
            this.messageDiv.style.color = "";
        }, 5_000);
    }

    // ==================== PRIVATE METHODS ====================

    private handleSubmit(e: Event): void {
        e.preventDefault();
        const formData = new FormData(this.form);
        const rawId = this.idInput.value;

        this.onSave({
            id: rawId === "" ? null : Number(rawId),
            name: formData.get("name") as string,
            description: (formData.get("description") as string) ?? "",
        });
    }

    private bindRowEvents(categories: CategoryDTO[]): void {
        this.tableBody.querySelectorAll(".btn-delete").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number((e.currentTarget as HTMLElement).dataset.id);
                if (confirm("Yakin hapus kategori ini?")) {
                    this.onDelete(id);
                }
            });
        });

        this.tableBody.querySelectorAll(".btn-edit").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number((e.currentTarget as HTMLElement).dataset.id);
                const category = categories.find(c => c.id === id);
                if (category) {
                    this.fillForm(category);
                }
            });
        });
    }

    private escapeHtml(text: string): string {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }
}
