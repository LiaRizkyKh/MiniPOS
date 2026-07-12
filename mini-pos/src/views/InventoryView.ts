import { ProductDTO, SupplierDTO, PurchaseDTO, StockMovementDTO, StockValuationDTO } from "../types/dto";
import { formatDateTimeJakarta } from "../utils/datetime";

/** Data penerimaan stok yang dikirim View ke callback onCreatePurchase. */
export interface PurchaseFormData {
    supplierId: number;
    items: { productId: number; quantity: number; unitCost: number }[];
    note: string;
}

/** Data penyesuaian stok yang dikirim View ke callback onAdjust. */
export interface AdjustFormData {
    productId: number;
    newStock: number;
    note: string;
}

/** Filter riwayat pergerakan stok. */
export interface MovementFilter {
    productId: number;
    type: string;
}

/**
 * InventoryView — meng-encapsulate DOM manipulation halaman Inventori
 * (Topik B): low stock alert, form penerimaan stok (pembelian),
 * riwayat pembelian, ledger pergerakan stok, dan dialog penyesuaian.
 *
 * Pattern sama dengan ProductView: View menerima callback dari Controller,
 * tanpa business logic dan tanpa akses API.
 */
export class InventoryView {
    private messageDiv: HTMLElement;

    // Low stock
    private lowStockBody: HTMLTableSectionElement;

    // Form pembelian
    private purchaseContainer: HTMLDetailsElement;
    private purchaseForm: HTMLFormElement;
    private supplierSelect: HTMLSelectElement;
    private itemsContainer: HTMLElement;
    private totalSpan: HTMLElement;

    // Riwayat
    private purchaseBody: HTMLTableSectionElement;
    private movementBody: HTMLTableSectionElement;
    private movementProductFilter: HTMLSelectElement;
    private movementTypeFilter: HTMLSelectElement;

    // Dialog penyesuaian
    private adjustDialog: HTMLDialogElement;
    private adjustForm: HTMLFormElement;
    private adjustMessageDiv: HTMLElement;

    // Data produk terakhir — untuk membuat option & prefill dialog
    private products: ProductDTO[] = [];

    private onCreatePurchase: (data: PurchaseFormData) => void;
    private onAdjust: (data: AdjustFormData) => void;
    private onFilterMovements: (filter: MovementFilter) => void;

    constructor(
        onCreatePurchase: (data: PurchaseFormData) => void,
        onAdjust: (data: AdjustFormData) => void,
        onFilterMovements: (filter: MovementFilter) => void
    ) {
        this.onCreatePurchase = onCreatePurchase;
        this.onAdjust = onAdjust;
        this.onFilterMovements = onFilterMovements;

        this.messageDiv = document.querySelector("#inventory-message")!;
        this.lowStockBody = document.querySelector("#low-stock-table-body")!;
        this.purchaseContainer = document.querySelector("#purchase-form-container")!;
        this.purchaseForm = document.querySelector("#purchase-form")!;
        this.supplierSelect = document.querySelector("#purchase-supplier")!;
        this.itemsContainer = document.querySelector("#purchase-items")!;
        this.totalSpan = document.querySelector("#purchase-total")!;
        this.purchaseBody = document.querySelector("#purchase-table-body")!;
        this.movementBody = document.querySelector("#movement-table-body")!;
        this.movementProductFilter = document.querySelector("#movement-product-filter")!;
        this.movementTypeFilter = document.querySelector("#movement-type-filter")!;
        this.adjustDialog = document.querySelector("#adjust-dialog")!;
        this.adjustForm = document.querySelector("#adjust-form")!;
        this.adjustMessageDiv = document.querySelector("#adjust-message")!;

        // Form pembelian
        this.purchaseForm.addEventListener("submit", (e) => this.handlePurchaseSubmit(e));
        this.purchaseForm.addEventListener("reset", () => {
            this.itemsContainer.innerHTML = "";
            this.addItemRow();
            this.updateTotal();
        });
        document.querySelector("#btn-add-item")!.addEventListener("click", () => this.addItemRow());
        // Event delegation: qty/harga berubah → hitung ulang total
        this.itemsContainer.addEventListener("input", () => this.updateTotal());
        this.itemsContainer.addEventListener("change", () => this.updateTotal());

        // Filter ledger
        const applyFilter = () => this.onFilterMovements({
            productId: Number(this.movementProductFilter.value) || 0,
            type: this.movementTypeFilter.value,
        });
        this.movementProductFilter.addEventListener("change", applyFilter);
        this.movementTypeFilter.addEventListener("change", applyFilter);

        // Dialog penyesuaian
        this.adjustForm.addEventListener("submit", (e) => this.handleAdjustSubmit(e));
        document.querySelector("#btn-adjust-cancel")!.addEventListener("click", () => {
            this.closeAdjustDialog();
        });

        // Mulai dengan satu baris item kosong
        this.addItemRow();
    }

    // ==================== RENDER OPTIONS ====================

    renderSupplierOptions(suppliers: SupplierDTO[]): void {
        this.supplierSelect.innerHTML =
            '<option value="">-- Pilih Supplier --</option>' +
            suppliers.map(s => `<option value="${s.id}">${this.escapeHtml(s.name)}</option>`).join("");
    }

    renderProductOptions(products: ProductDTO[]): void {
        this.products = products;

        this.movementProductFilter.innerHTML =
            '<option value="">Semua Produk</option>' +
            products.map(p => `<option value="${p.id}">${this.escapeHtml(p.name)}</option>`).join("");

        // Perbarui option di baris item yang sudah ada (dengan mempertahankan pilihan)
        this.itemsContainer.querySelectorAll<HTMLSelectElement>(".item-product").forEach(select => {
            const selected = select.value;
            select.innerHTML = this.productOptionsHtml();
            select.value = selected;
        });
    }

    // ==================== LOW STOCK ====================

    renderLowStock(products: ProductDTO[]): void {
        if (products.length === 0) {
            this.lowStockBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center;">
                        ✅ Semua produk di atas batas minimum stok
                    </td>
                </tr>
            `;
            return;
        }

        this.lowStockBody.innerHTML = products.map(p => `
            <tr data-product-id="${p.id}">
                <td><code>${this.escapeHtml(p.sku)}</code></td>
                <td>${this.escapeHtml(p.name)}</td>
                <td><mark>${p.stock}</mark></td>
                <td>${p.minStock}</td>
                <td>
                    <div class="grid" style="gap: 0.5rem;">
                        <button class="btn-restock outline" data-id="${p.id}">
                            Restock
                        </button>
                        <button class="btn-adjust outline secondary" data-id="${p.id}">
                            Sesuaikan
                        </button>
                    </div>
                </td>
            </tr>
        `).join("");

        this.lowStockBody.querySelectorAll(".btn-restock").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number((e.currentTarget as HTMLElement).dataset.id);
                this.openPurchaseFormFor(id);
            });
        });

        this.lowStockBody.querySelectorAll(".btn-adjust").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number((e.currentTarget as HTMLElement).dataset.id);
                const product = this.products.find(p => p.id === id);
                if (product) {
                    this.openAdjustDialog(product);
                }
            });
        });
    }

    // ==================== B.6: STOCK VALUATION ====================

    renderValuation(valuation: StockValuationDTO): void {
        const totalEl = document.querySelector("#valuation-total");
        const summaryEl = document.querySelector("#valuation-summary");
        const body = document.querySelector<HTMLTableSectionElement>("#valuation-table-body");
        if (!totalEl || !summaryEl || !body) return;

        totalEl.textContent = `Rp ${valuation.totalValue.toLocaleString("id-ID")}`;
        summaryEl.textContent =
            `${valuation.productCount} produk aktif, ${valuation.totalUnits.toLocaleString("id-ID")} unit`;

        if (valuation.categories.length === 0) {
            body.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center;">
                        Belum ada produk aktif
                    </td>
                </tr>
            `;
            return;
        }

        body.innerHTML = valuation.categories.map(c => `
            <tr>
                <td>${this.escapeHtml(c.categoryName)}</td>
                <td>${c.productCount}</td>
                <td>${c.totalUnits.toLocaleString("id-ID")}</td>
                <td>Rp ${c.totalValue.toLocaleString("id-ID")}</td>
            </tr>
        `).join("");
    }

    // ==================== RIWAYAT PEMBELIAN ====================

    renderPurchases(purchases: PurchaseDTO[]): void {
        if (purchases.length === 0) {
            this.purchaseBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center;">
                        Belum ada pembelian
                    </td>
                </tr>
            `;
            return;
        }

        this.purchaseBody.innerHTML = purchases.map(p => {
            const itemsText = p.items
                .map(item => `${this.escapeHtml(item.productName)} ×${item.quantity}`)
                .join(", ");
            return `
                <tr>
                    <td><code>${this.escapeHtml(p.code)}</code></td>
                    <td>${formatDateTimeJakarta(p.purchaseDate)}</td>
                    <td>${p.supplierName ? this.escapeHtml(p.supplierName) : `#${p.supplierId}`}</td>
                    <td>${itemsText}</td>
                    <td>${p.totalQuantity}</td>
                    <td>Rp ${p.totalCost.toLocaleString("id-ID")}</td>
                    <td>${this.escapeHtml(p.note || "-")}</td>
                </tr>
            `;
        }).join("");
    }

    // ==================== LEDGER PERGERAKAN STOK ====================

    renderMovements(movements: StockMovementDTO[]): void {
        if (movements.length === 0) {
            this.movementBody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align: center;">
                        Belum ada pergerakan stok
                    </td>
                </tr>
            `;
            return;
        }

        this.movementBody.innerHTML = movements.map(m => {
            const sign = m.quantityChange > 0 ? "+" : "";
            const change = `${sign}${m.quantityChange}`;
            const reference = m.referenceCode
                ? `${m.referenceType} (${this.escapeHtml(m.referenceCode)})`
                : m.referenceType;
            return `
                <tr>
                    <td>${formatDateTimeJakarta(m.createdAt)}</td>
                    <td>${m.productName ? this.escapeHtml(m.productName) : `#${m.productId}`}</td>
                    <td>${this.movementBadge(m.movementType)}</td>
                    <td>${m.quantityChange > 0 ? `<ins>${change}</ins>` : `<del>${change}</del>`}</td>
                    <td>${m.stockBefore} → ${m.stockAfter}</td>
                    <td>${reference}</td>
                    <td>${m.userName ? this.escapeHtml(m.userName) : "-"}</td>
                    <td>${this.escapeHtml(m.note || "-")}</td>
                </tr>
            `;
        }).join("");
    }

    // ==================== FORM PEMBELIAN ====================

    /** Buka form pembelian dengan satu item produk sudah terpilih (tombol Restock). */
    openPurchaseFormFor(productId: number): void {
        this.purchaseContainer.open = true;

        const selects = Array.from(
            this.itemsContainer.querySelectorAll<HTMLSelectElement>(".item-product")
        );

        // Produk sudah ada di form (klik Restock 2x) → jangan duplikat,
        // cukup fokuskan ke input qty baris tersebut.
        const existingRow = selects.find(select => select.value === String(productId));
        if (existingRow) {
            (existingRow.closest(".purchase-item-row")
                ?.querySelector(".item-qty") as HTMLInputElement | null)?.focus();
            this.purchaseForm.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }

        // Pakai baris kosong pertama jika ada, kalau tidak tambah baris baru
        const emptyRow = selects.find(select => select.value === "");
        if (emptyRow) {
            emptyRow.value = String(productId);
        } else {
            this.addItemRow(productId);
        }

        this.purchaseForm.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    resetPurchaseForm(): void {
        this.purchaseForm.reset();
        this.itemsContainer.innerHTML = "";
        this.addItemRow();
        this.updateTotal();
    }

    // ==================== DIALOG PENYESUAIAN ====================

    openAdjustDialog(product: ProductDTO): void {
        const el = this.adjustForm.elements;
        (el.namedItem("productId") as HTMLInputElement).value = String(product.id);
        (el.namedItem("productName") as HTMLInputElement).value = `${product.name} (${product.sku})`;
        (el.namedItem("currentStock") as HTMLInputElement).value = String(product.stock);
        (el.namedItem("newStock") as HTMLInputElement).value = String(product.stock);
        (el.namedItem("note") as HTMLInputElement).value = "";

        this.adjustMessageDiv.style.display = "none";
        this.adjustDialog.showModal();
    }

    closeAdjustDialog(): void {
        this.adjustDialog.close();
    }

    /** Pesan error di DALAM dialog penyesuaian (dialog tetap terbuka). */
    showAdjustError(message: string): void {
        this.adjustMessageDiv.textContent = message;
        this.adjustMessageDiv.style.display = "block";
        this.adjustMessageDiv.style.color = "var(--pico-color-red-500, red)";
    }

    // ==================== PESAN ====================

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

    private addItemRow(preselectProductId?: number): void {
        const row = document.createElement("div");
        row.className = "grid purchase-item-row";
        row.innerHTML = `
            <select class="item-product" required aria-label="Produk">
                ${this.productOptionsHtml()}
            </select>
            <input type="number" class="item-qty" required min="1" placeholder="Qty" aria-label="Jumlah">
            <input type="number" class="item-cost" required min="0" placeholder="Harga beli/unit" aria-label="Harga beli per unit">
            <button type="button" class="btn-remove-item outline secondary">✕</button>
        `;

        row.querySelector(".btn-remove-item")!.addEventListener("click", () => {
            row.remove();
            this.updateTotal();
        });

        if (preselectProductId) {
            (row.querySelector(".item-product") as HTMLSelectElement).value = String(preselectProductId);
        }

        this.itemsContainer.appendChild(row);
    }

    private productOptionsHtml(): string {
        return '<option value="">-- Pilih Produk --</option>' +
            this.products.map(p =>
                `<option value="${p.id}">${this.escapeHtml(p.name)} (stok: ${p.stock})</option>`
            ).join("");
    }

    private updateTotal(): void {
        let total = 0;
        this.itemsContainer.querySelectorAll(".purchase-item-row").forEach(row => {
            const qty = Number((row.querySelector(".item-qty") as HTMLInputElement).value) || 0;
            const cost = Number((row.querySelector(".item-cost") as HTMLInputElement).value) || 0;
            total += qty * cost;
        });
        this.totalSpan.textContent = `Rp ${total.toLocaleString("id-ID")}`;
    }

    private handlePurchaseSubmit(e: Event): void {
        e.preventDefault();

        const items: PurchaseFormData["items"] = [];
        this.itemsContainer.querySelectorAll(".purchase-item-row").forEach(row => {
            const productId = Number((row.querySelector(".item-product") as HTMLSelectElement).value);
            const quantity = Number((row.querySelector(".item-qty") as HTMLInputElement).value);
            const unitCost = Number((row.querySelector(".item-cost") as HTMLInputElement).value);
            if (productId > 0) {
                items.push({ productId, quantity, unitCost });
            }
        });

        const formData = new FormData(this.purchaseForm);
        this.onCreatePurchase({
            supplierId: Number(formData.get("supplierId")),
            items,
            note: (formData.get("note") as string) ?? "",
        });
    }

    private handleAdjustSubmit(e: Event): void {
        e.preventDefault();
        const el = this.adjustForm.elements;

        this.onAdjust({
            productId: Number((el.namedItem("productId") as HTMLInputElement).value),
            newStock: Number((el.namedItem("newStock") as HTMLInputElement).value),
            note: (el.namedItem("note") as HTMLInputElement).value,
        });
    }

    private movementBadge(type: string): string {
        switch (type) {
            case "IN": return "🟢 IN";
            case "OUT": return "🔴 OUT";
            case "ADJUSTMENT": return "🟡 ADJ";
            default: return type;
        }
    }

    private escapeHtml(text: string): string {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }
}
