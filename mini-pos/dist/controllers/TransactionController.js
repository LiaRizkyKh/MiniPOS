"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionController = void 0;
const TransactionView_1 = require("../views/TransactionView");
const PaymentModal_1 = require("../views/PaymentModal");
const ReceiptView_1 = require("../views/ReceiptView");
const mappers_1 = require("../utils/mappers");
const session_1 = require("../utils/session");
/**
 * TransactionController — algoritma keranjang kasir + proses checkout.
 * (Tugas Take-Home Utama #1)
 *
 * Keranjang adalah state frontend; saat "Proses Transaksi" ditekan,
 * seluruh keranjang dikirim SEKALIGUS ke POST /api/transactions/process.
 * Backend (TransactionService) memvalidasi stok + menyimpan transaksi +
 * memotong stok secara ATOMIK — frontend tidak memotong stok sendiri.
 */
class TransactionController {
    view;
    api;
    cart = [];
    products = [];
    paymentModal = new PaymentModal_1.PaymentModal();
    receiptView = new ReceiptView_1.ReceiptView();
    constructor(api) {
        this.api = api;
        this.view = new TransactionView_1.TransactionView((productId, qty) => this.handleAddToCart(productId, qty), (productId) => this.handleRemoveItem(productId), () => this.handleCheckout());
        this.loadProducts();
        this.loadHistory();
        this.view.renderCart(this.cart, 0);
    }
    // ==================== ALGORITMA KERANJANG ====================
    handleAddToCart(productId, quantity) {
        if (!productId) {
            this.view.showError("Pilih produk terlebih dahulu.");
            return;
        }
        if (!Number.isInteger(quantity) || quantity <= 0) {
            this.view.showError("Qty harus bilangan bulat lebih dari 0.");
            return;
        }
        const product = this.products.find(p => p.id === productId);
        if (!product)
            return;
        const existing = this.cart.find(item => item.productId === productId);
        const totalQty = (existing?.quantity ?? 0) + quantity;
        // Validasi awal di frontend (validasi FINAL tetap di backend saat proses)
        if (totalQty > product.stock) {
            this.view.showError(`Stok "${product.name}" tidak cukup (sisa: ${product.stock}, di keranjang: ${existing?.quantity ?? 0})`);
            return;
        }
        if (existing) {
            // Produk sama → gabungkan quantity
            existing.quantity = totalQty;
            existing.subtotal = existing.price * totalQty;
        }
        else {
            this.cart.push({
                productId: product.id,
                productName: product.name,
                price: product.price,
                quantity,
                subtotal: product.price * quantity,
            });
        }
        this.view.hideReceipt();
        this.renderCart();
    }
    handleRemoveItem(productId) {
        this.cart = this.cart.filter(item => item.productId !== productId);
        this.renderCart();
    }
    get cartTotal() {
        return this.cart.reduce((sum, item) => sum + item.subtotal, 0);
    }
    renderCart() {
        this.view.renderCart(this.cart, this.cartTotal);
    }
    // ==================== CHECKOUT ====================
    /**
     * Flow pembayaran (Praktikum 10): pilih method → proses → receipt.
     * Tombol "Proses Transaksi" membuka PaymentModal; setelah user memilih
     * metode, data dikirim ke backend (strategy dibuat di server via
     * PaymentFactory), lalu struk ditampilkan lewat ReceiptView.
     */
    handleCheckout() {
        if (this.cart.length === 0) {
            this.view.showError("Keranjang kosong — tambahkan item dulu.");
            return;
        }
        // Tampilkan payment modal dengan total keranjang
        this.paymentModal.show(this.cartTotal, (payment) => {
            void this.processPayment(payment);
        });
    }
    async processPayment(payment) {
        const payload = {
            userId: (0, session_1.getCurrentUser)()?.id ?? 0,
            items: this.cart.map(item => ({
                productId: item.productId,
                quantity: item.quantity,
            })),
            paymentMethod: payment.method,
        };
        if (payment.cashReceived !== undefined) {
            payload.cashReceived = payment.cashReceived;
        }
        if (payment.bankName !== undefined) {
            payload.bankName = payment.bankName;
        }
        const result = await this.api.transactionProcess(payload);
        if (result.success && result.data) {
            this.view.showSuccess(`Transaksi ${result.data.code} berhasil!`);
            // Show receipt (modal struk pembayaran)
            this.receiptView.show((0, mappers_1.dtoToTransaction)(result.data));
            // Bersihkan keranjang & refresh data (stok sudah dipotong backend)
            this.cart = [];
            this.renderCart();
            this.view.resetInputs();
            await this.loadProducts();
            await this.loadHistory();
        }
        else {
            // Error validasi backend: stok kurang, uang kurang, dll.
            this.view.showError(result.error ?? "Transaksi gagal tanpa pesan.");
        }
    }
    // ==================== DATA LOADING ====================
    async loadProducts() {
        const result = await this.api.productGetAll();
        if (result.success && result.data) {
            this.products = result.data;
            this.view.renderProductOptions(this.products);
        }
    }
    async loadHistory() {
        const result = await this.api.transactionGetAll();
        if (result.success && result.data) {
            this.view.renderHistory(result.data);
        }
    }
}
exports.TransactionController = TransactionController;
//# sourceMappingURL=TransactionController.js.map