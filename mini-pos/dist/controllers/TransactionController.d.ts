import { BrowserAPI } from "../utils/BrowserAPI";
/**
 * TransactionController — algoritma keranjang kasir + proses checkout.
 * (Tugas Take-Home Utama #1)
 *
 * Keranjang adalah state frontend; saat "Proses Transaksi" ditekan,
 * seluruh keranjang dikirim SEKALIGUS ke POST /api/transactions/process.
 * Backend (TransactionService) memvalidasi stok + menyimpan transaksi +
 * memotong stok secara ATOMIK — frontend tidak memotong stok sendiri.
 */
export declare class TransactionController {
    private view;
    private api;
    private cart;
    private products;
    private paymentModal;
    private receiptView;
    constructor(api: BrowserAPI);
    private handleAddToCart;
    private handleRemoveItem;
    private get cartTotal();
    private renderCart;
    /**
     * Flow pembayaran (Praktikum 10): pilih method → proses → receipt.
     * Tombol "Proses Transaksi" membuka PaymentModal; setelah user memilih
     * metode, data dikirim ke backend (strategy dibuat di server via
     * PaymentFactory), lalu struk ditampilkan lewat ReceiptView.
     */
    private handleCheckout;
    private processPayment;
    private loadProducts;
    private loadHistory;
}
//# sourceMappingURL=TransactionController.d.ts.map