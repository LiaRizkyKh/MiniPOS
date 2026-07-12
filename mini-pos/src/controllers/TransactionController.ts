import { TransactionView, CartItemVM } from "../views/TransactionView";
import { BrowserAPI } from "../utils/BrowserAPI";
import { ProductDTO } from "../types/dto";
import { PaymentModal, PaymentData } from "../views/PaymentModal";
import { ReceiptView } from "../views/ReceiptView";
import { dtoToTransaction } from "../utils/mappers";
import { getCurrentUser } from "../utils/session";

/**
 * TransactionController — algoritma keranjang kasir + proses checkout.
 * (Tugas Take-Home Utama #1)
 *
 * Keranjang adalah state frontend; saat "Proses Transaksi" ditekan,
 * seluruh keranjang dikirim SEKALIGUS ke POST /api/transactions/process.
 * Backend (TransactionService) memvalidasi stok + menyimpan transaksi +
 * memotong stok secara ATOMIK — frontend tidak memotong stok sendiri.
 */


export class TransactionController {
    private view: TransactionView;
    private api: BrowserAPI;

    private cart: CartItemVM[] = [];
    private products: ProductDTO[] = [];

    private paymentModal = new PaymentModal();
    private receiptView = new ReceiptView();

    constructor(api: BrowserAPI) {
        this.api = api;

        this.view = new TransactionView(
            (productId, qty) => this.handleAddToCart(productId, qty),
            (productId) => this.handleRemoveItem(productId),
            () => this.handleCheckout()
        );

        this.loadProducts();
        this.loadHistory();
        this.view.renderCart(this.cart, 0);
    }

    // ==================== ALGORITMA KERANJANG ====================

    private handleAddToCart(productId: number, quantity: number): void {
        if (!productId) {
            this.view.showError("Pilih produk terlebih dahulu.");
            return;
        }
        if (!Number.isInteger(quantity) || quantity <= 0) {
            this.view.showError("Qty harus bilangan bulat lebih dari 0.");
            return;
        }

        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        const existing = this.cart.find(item => item.productId === productId);
        const totalQty = (existing?.quantity ?? 0) + quantity;

        // Validasi awal di frontend (validasi FINAL tetap di backend saat proses)
        if (totalQty > product.stock) {
            this.view.showError(
                `Stok "${product.name}" tidak cukup (sisa: ${product.stock}, di keranjang: ${existing?.quantity ?? 0})`
            );
            return;
        }

        if (existing) {
            // Produk sama → gabungkan quantity
            existing.quantity = totalQty;
            existing.subtotal = existing.price * totalQty;
        } else {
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

    private handleRemoveItem(productId: number): void {
        this.cart = this.cart.filter(item => item.productId !== productId);
        this.renderCart();
    }

    private get cartTotal(): number {
        return this.cart.reduce((sum, item) => sum + item.subtotal, 0);
    }

    private renderCart(): void {
        this.view.renderCart(this.cart, this.cartTotal);
    }

    // ==================== CHECKOUT ====================

    /**
     * Flow pembayaran (Praktikum 10): pilih method → proses → receipt.
     * Tombol "Proses Transaksi" membuka PaymentModal; setelah user memilih
     * metode, data dikirim ke backend (strategy dibuat di server via
     * PaymentFactory), lalu struk ditampilkan lewat ReceiptView.
     */
    private handleCheckout(): void {
        if (this.cart.length === 0) {
            this.view.showError("Keranjang kosong — tambahkan item dulu.");
            return;
        }

        // Tampilkan payment modal dengan total keranjang
        this.paymentModal.show(this.cartTotal, (payment) => {
            void this.processPayment(payment);
        });
    }

    private async processPayment(payment: PaymentData): Promise<void> {
        const payload: Parameters<BrowserAPI["transactionProcess"]>[0] = {
            userId: getCurrentUser()?.id ?? 0,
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
            this.receiptView.show(dtoToTransaction(result.data));

            // Bersihkan keranjang & refresh data (stok sudah dipotong backend)
            this.cart = [];
            this.renderCart();
            this.view.resetInputs();
            await this.loadProducts();
            await this.loadHistory();
        } else {
            // Error validasi backend: stok kurang, uang kurang, dll.
            this.view.showError(result.error ?? "Transaksi gagal tanpa pesan.");
        }
    }

    // ==================== DATA LOADING ====================

    private async loadProducts(): Promise<void> {
        const result = await this.api.productGetAll();
        if (result.success && result.data) {
            this.products = result.data;
            this.view.renderProductOptions(this.products);
        }
    }

    private async loadHistory(): Promise<void> {
        const result = await this.api.transactionGetAll();
        if (result.success && result.data) {
            this.view.renderHistory(result.data);
        }
    }
}
