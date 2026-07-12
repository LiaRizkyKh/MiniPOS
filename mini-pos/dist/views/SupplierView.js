"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierView = void 0;
/**
 * SupplierView — meng-encapsulate DOM manipulation halaman manajemen
 * supplier (Topik B: Modul Inventory & Supplier).
 *
 * Pattern sama dengan CategoryView: View menerima callback,
 * rendering via class, tanpa business logic.
 */
class SupplierView {
    tableBody;
    form;
    idInput;
    formSummary;
    formContainer;
    messageDiv;
    onSave;
    onDelete;
    constructor(onSave, onDelete) {
        this.onSave = onSave;
        this.onDelete = onDelete;
        this.tableBody = document.querySelector("#supplier-table-body");
        this.form = document.querySelector("#supplier-form");
        this.idInput = document.querySelector("#supplier-id");
        this.formSummary = document.querySelector("#supplier-form-summary");
        this.formContainer = document.querySelector("#supplier-form-container");
        this.messageDiv = document.querySelector("#supplier-message");
        this.form.addEventListener("submit", (e) => this.handleSubmit(e));
        this.form.addEventListener("reset", () => {
            // Kembali ke mode "tambah" saat form di-reset manual
            this.idInput.value = "";
            this.formSummary.textContent = "Tambah Supplier Baru";
        });
    }
    renderSuppliers(suppliers) {
        if (suppliers.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center;">
                        Belum ada supplier
                    </td>
                </tr>
            `;
            return;
        }
        this.tableBody.innerHTML = suppliers.map(s => `
            <tr data-supplier-id="${s.id}">
                <td>${this.escapeHtml(s.name)}</td>
                <td>${this.escapeHtml(s.contactPerson || "-")}</td>
                <td>${this.escapeHtml(s.phone)}</td>
                <td>${this.escapeHtml(s.email || "-")}</td>
                <td>${s.purchaseCount}</td>
                <td>
                    <div class="grid" style="gap: 0.5rem;">
                        <button class="btn-edit outline" data-id="${s.id}">
                            Edit
                        </button>
                        <button class="btn-delete outline secondary" data-id="${s.id}">
                            Hapus
                        </button>
                    </div>
                </td>
            </tr>
        `).join("");
        this.bindRowEvents(suppliers);
    }
    /**
     * Isi form dengan data supplier untuk mode edit.
     */
    fillForm(supplier) {
        this.idInput.value = String(supplier.id);
        const el = this.form.elements;
        el.namedItem("name").value = supplier.name;
        el.namedItem("contactPerson").value = supplier.contactPerson;
        el.namedItem("phone").value = supplier.phone;
        el.namedItem("email").value = supplier.email;
        el.namedItem("address").value = supplier.address;
        this.formSummary.textContent = `Edit Supplier: ${supplier.name}`;
        this.formContainer.open = true;
        this.form.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    resetForm() {
        this.form.reset();
        this.idInput.value = "";
        this.formSummary.textContent = "Tambah Supplier Baru";
    }
    highlightRow(supplierId) {
        const row = this.tableBody.querySelector(`tr[data-supplier-id="${supplierId}"]`);
        row?.classList.add("row-highlight");
    }
    showSuccess(message) {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.setAttribute("role", "alert");
        setTimeout(() => {
            this.messageDiv.style.display = "none";
        }, 3_000);
    }
    showError(message) {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.style.color = "var(--pico-color-red-500, red)";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
            this.messageDiv.style.color = "";
        }, 5_000);
    }
    // ==================== PRIVATE METHODS ====================
    handleSubmit(e) {
        e.preventDefault();
        const formData = new FormData(this.form);
        const rawId = this.idInput.value;
        this.onSave({
            id: rawId === "" ? null : Number(rawId),
            name: formData.get("name"),
            contactPerson: formData.get("contactPerson") ?? "",
            phone: formData.get("phone"),
            email: formData.get("email") ?? "",
            address: formData.get("address") ?? "",
        });
    }
    bindRowEvents(suppliers) {
        this.tableBody.querySelectorAll(".btn-delete").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number(e.currentTarget.dataset.id);
                if (confirm("Yakin hapus supplier ini? Riwayat pembelian tetap tersimpan.")) {
                    this.onDelete(id);
                }
            });
        });
        this.tableBody.querySelectorAll(".btn-edit").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number(e.currentTarget.dataset.id);
                const supplier = suppliers.find(s => s.id === id);
                if (supplier) {
                    this.fillForm(supplier);
                }
            });
        });
    }
    escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }
}
exports.SupplierView = SupplierView;
//# sourceMappingURL=SupplierView.js.map