"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionView = void 0;
const datetime_1 = require("../utils/datetime");
/**
 * TransactionView — DOM manipulation untuk halaman kasir (transaksi).
 * Pattern sama: View menerima callback dari Controller, tanpa business logic.
 */
class TransactionView {
    productSelect;
    qtyInput;
    cartBody;
    cartTotalEl;
    receiptPre;
    historyBody;
    messageDiv;
    onAddToCart;
    onRemoveItem;
    /** Dipanggil saat tombol "Proses Transaksi" ditekan — Controller membuka PaymentModal. */
    onProcess;
    constructor(onAddToCart, onRemoveItem, onProcess) {
        this.onAddToCart = onAddToCart;
        this.onRemoveItem = onRemoveItem;
        this.onProcess = onProcess;
        this.productSelect = document.querySelector("#trx-product-select");
        this.qtyInput = document.querySelector("#trx-qty");
        this.cartBody = document.querySelector("#trx-cart-body");
        this.cartTotalEl = document.querySelector("#trx-cart-total");
        this.receiptPre = document.querySelector("#trx-receipt");
        this.historyBody = document.querySelector("#trx-history-body");
        this.messageDiv = document.querySelector("#trx-message");
        document.querySelector("#trx-btn-add").addEventListener("click", (e) => {
            e.preventDefault();
            this.onAddToCart(Number(this.productSelect.value), Number(this.qtyInput.value));
        });
        document.querySelector("#trx-btn-process").addEventListener("click", (e) => {
            e.preventDefault();
            this.onProcess();
        });
    }
    /** Isi dropdown produk (nama + stok tersisa). */
    renderProductOptions(products) {
        this.productSelect.innerHTML =
            '<option value="">-- Pilih Produk --</option>' +
                products.map(p => `
                <option value="${p.id}" ${p.stock === 0 ? "disabled" : ""}>
                    ${this.escapeHtml(p.name)} — Rp ${p.price.toLocaleString("id-ID")} (stok: ${p.stock})
                </option>
            `).join("");
    }
    renderCart(items, total) {
        if (items.length === 0) {
            this.cartBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center;">Keranjang kosong</td>
                </tr>
            `;
        }
        else {
            this.cartBody.innerHTML = items.map(item => `
                <tr>
                    <td>${this.escapeHtml(item.productName)}</td>
                    <td>Rp ${item.price.toLocaleString("id-ID")}</td>
                    <td>${item.quantity}</td>
                    <td>Rp ${item.subtotal.toLocaleString("id-ID")}</td>
                    <td>
                        <button class="btn-remove outline secondary" data-id="${item.productId}">
                            Hapus
                        </button>
                    </td>
                </tr>
            `).join("");
            this.cartBody.querySelectorAll(".btn-remove").forEach(btn => {
                btn.addEventListener("click", (e) => {
                    const id = Number(e.currentTarget.dataset.id);
                    this.onRemoveItem(id);
                });
            });
        }
        this.cartTotalEl.textContent = `Rp ${total.toLocaleString("id-ID")}`;
    }
    renderHistory(transactions) {
        if (transactions.length === 0) {
            this.historyBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center;">Belum ada transaksi</td>
                </tr>
            `;
            return;
        }
        this.historyBody.innerHTML = transactions.map(t => `
            <tr>
                <td><code>${this.escapeHtml(t.code)}</code></td>
                <td>${(0, datetime_1.formatDateTimeJakarta)(t.transactionDate)}</td>
                <td>${this.escapeHtml(t.paymentMethod)}</td>
                <td>Rp ${t.totalAmount.toLocaleString("id-ID")}</td>
                <td>${t.status === "SUCCESS" ? "✅" : "❌"} ${this.escapeHtml(t.status)}</td>
            </tr>
        `).join("");
    }
    showReceipt(receipt) {
        this.receiptPre.textContent = receipt;
        this.receiptPre.style.display = "block";
    }
    hideReceipt() {
        this.receiptPre.style.display = "none";
    }
    resetInputs() {
        this.qtyInput.value = "1";
        this.productSelect.value = "";
    }
    showSuccess(message) {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.style.color = "";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
        }, 3_000);
    }
    /** Pesan error dari Backend (validasi stok, uang kurang, dsb). */
    showError(message) {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.style.color = "var(--pico-color-red-500, red)";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
            this.messageDiv.style.color = "";
        }, 5_000);
    }
    escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }
}
exports.TransactionView = TransactionView;
//# sourceMappingURL=TransactionView.js.map