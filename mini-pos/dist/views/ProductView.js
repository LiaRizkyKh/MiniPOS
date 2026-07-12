"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductView = void 0;
/**
 * ProductView — class yang meng-encapsulate semua DOM manipulation
 * untuk halaman manajemen produk.
 *
 * Prinsip: View HANYA bertanggung jawab untuk rendering dan event capturing.
 * View TIDAK melakukan business logic atau data access.
 */
class ProductView {
    tableBody;
    form;
    searchInput;
    categorySelect;
    categoryFilter;
    messageDiv;
    // Elemen dialog edit (popup modal)
    editDialog;
    editForm;
    editCategorySelect;
    editMessageDiv;
    // Simpan hasil render terakhir supaya tombol Edit bisa mengisi form
    lastProducts = [];
    // Callback functions — diberikan oleh Controller
    onSave;
    onUpdate;
    onDelete;
    onSearch;
    onFilterCategory;
    constructor(onSave, onUpdate, onDelete, onSearch, onFilterCategory = () => { }) {
        this.onSave = onSave;
        this.onUpdate = onUpdate;
        this.onDelete = onDelete;
        this.onSearch = onSearch;
        this.onFilterCategory = onFilterCategory;
        // Ambil referensi ke DOM elements
        this.tableBody = document.querySelector("#product-table-body");
        this.form = document.querySelector("#product-form");
        this.searchInput = document.querySelector("#product-search");
        this.categorySelect = document.querySelector("#category-select");
        this.categoryFilter = document.querySelector("#product-category-filter");
        this.messageDiv = document.querySelector("#product-message");
        this.editDialog = document.querySelector("#product-edit-dialog");
        this.editForm = document.querySelector("#product-edit-form");
        this.editCategorySelect = document.querySelector("#edit-category-select");
        this.editMessageDiv = document.querySelector("#product-edit-message");
        // Bind events
        this.form.addEventListener("submit", (e) => this.handleSubmit(e));
        this.searchInput.addEventListener("input", () => {
            this.onSearch(this.searchInput.value);
        });
        this.categoryFilter?.addEventListener("change", () => {
            this.onFilterCategory(Number(this.categoryFilter.value) || 0);
        });
        // Dialog edit: Simpan → submit ke onUpdate; Batal → tutup dialog
        this.editForm.addEventListener("submit", (e) => this.handleEditSubmit(e));
        document.querySelector("#btn-edit-cancel").addEventListener("click", () => {
            this.closeEditDialog();
        });
    }
    /**
     * Render daftar produk ke tabel.
     * Data berupa DTO (plain JSON dari API), bukan class Model.
     */
    renderProducts(products) {
        this.lastProducts = products;
        if (products.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center;">
                        Tidak ada produk ditemukan
                    </td>
                </tr>
            `;
            return;
        }
        this.tableBody.innerHTML = products.map(p => `
            <tr data-product-id="${p.id}">
                <td><code>${this.escapeHtml(p.sku)}</code></td>
                <td>${this.escapeHtml(p.name)}</td>
                <td>${p.categoryName ? this.escapeHtml(p.categoryName) : `#${p.categoryId}`}</td>
                <td>Rp ${p.price.toLocaleString("id-ID")}</td>
                <td>
                    ${p.stock}
                    ${p.isLowStock ? '<mark>LOW</mark>' : ''}
                </td>
                <td>${p.minStock}</td>
                <td>
                    <div class="grid" style="gap: 0.5rem;">
                        <button class="btn-edit outline" data-id="${p.id}">
                            Edit
                        </button>
                        <button class="btn-delete outline secondary" data-id="${p.id}">
                            Hapus
                        </button>
                    </div>
                </td>
            </tr>
        `).join("");
        this.bindRowEvents();
    }
    /**
     * Render options kategori di dropdown form dan dropdown filter.
     */
    renderCategories(categories) {
        const options = categories.map(c => `<option value="${c.id}">${this.escapeHtml(c.name)}</option>`).join("");
        this.categorySelect.innerHTML =
            '<option value="">-- Pilih Kategori --</option>' + options;
        this.editCategorySelect.innerHTML =
            '<option value="">-- Pilih Kategori --</option>' + options;
        if (this.categoryFilter) {
            this.categoryFilter.innerHTML =
                '<option value="">Semua Kategori</option>' + options;
        }
    }
    // ==================== EDIT DIALOG ====================
    /**
     * Buka popup edit dan isi form dengan data produk.
     */
    openEditDialog(product) {
        const el = this.editForm.elements;
        el.namedItem("id").value = String(product.id);
        el.namedItem("sku").value = product.sku;
        el.namedItem("name").value = product.name;
        el.namedItem("categoryId").value = String(product.categoryId);
        el.namedItem("price").value = String(product.price);
        el.namedItem("stock").value = String(product.stock);
        el.namedItem("minStock").value = String(product.minStock);
        el.namedItem("description").value = product.description;
        this.editMessageDiv.style.display = "none";
        this.editDialog.showModal();
    }
    /**
     * Tutup popup edit (dipanggil saat Batal atau setelah Simpan sukses).
     */
    closeEditDialog() {
        this.editDialog.close();
    }
    /**
     * Pesan error di DALAM dialog (mis. validasi backend gagal),
     * supaya user bisa langsung koreksi tanpa dialog tertutup.
     */
    showEditError(message) {
        this.editMessageDiv.textContent = message;
        this.editMessageDiv.style.display = "block";
        this.editMessageDiv.style.color = "var(--pico-color-red-500, red)";
    }
    /**
     * Highlight baris produk (animasi saat baru ditambahkan).
     */
    highlightRow(productId) {
        const row = this.tableBody.querySelector(`tr[data-product-id="${productId}"]`);
        row?.classList.add("row-highlight");
    }
    /**
     * Tampilkan pesan success.
     */
    showSuccess(message) {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.className = ""; // Reset classes
        this.messageDiv.setAttribute("role", "alert");
        // Auto-hide setelah 3 detik
        setTimeout(() => {
            this.messageDiv.style.display = "none";
        }, 3_000);
    }
    /**
     * Tampilkan pesan error.
     */
    showError(message) {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.style.color = "var(--pico-color-red-500, red)";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
            this.messageDiv.style.color = "";
        }, 5_000);
    }
    /**
     * Reset form setelah submit.
     */
    resetForm() {
        this.form.reset();
    }
    // ==================== PRIVATE METHODS ====================
    handleSubmit(e) {
        e.preventDefault();
        const formData = new FormData(this.form);
        this.onSave({
            sku: formData.get("sku"),
            name: formData.get("name"),
            categoryId: Number(formData.get("categoryId")),
            price: Number(formData.get("price")),
            stock: Number(formData.get("stock")),
            minStock: Number(formData.get("minStock")),
            description: formData.get("description") ?? "",
        });
    }
    bindRowEvents() {
        // Bind delete buttons
        this.tableBody.querySelectorAll(".btn-delete").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number(e.currentTarget.dataset.id);
                if (confirm("Yakin hapus produk ini?")) {
                    this.onDelete(id);
                }
            });
        });
        // Bind edit buttons → buka popup edit berisi data produk
        this.tableBody.querySelectorAll(".btn-edit").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number(e.currentTarget.dataset.id);
                const product = this.lastProducts.find(p => p.id === id);
                if (product) {
                    this.openEditDialog(product);
                }
            });
        });
    }
    handleEditSubmit(e) {
        e.preventDefault();
        const formData = new FormData(this.editForm);
        this.onUpdate(Number(formData.get("id")), {
            name: formData.get("name"),
            categoryId: Number(formData.get("categoryId")),
            price: Number(formData.get("price")),
            stock: Number(formData.get("stock")),
            minStock: Number(formData.get("minStock")),
            description: formData.get("description") ?? "",
        });
    }
    /**
     * Escape HTML untuk mencegah XSS.
     */
    escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }
}
exports.ProductView = ProductView;
//# sourceMappingURL=ProductView.js.map