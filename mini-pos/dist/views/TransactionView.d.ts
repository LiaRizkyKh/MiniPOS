import { ProductDTO, TransactionDTO } from "../types/dto";
/** Item di keranjang (state milik Controller, View hanya me-render). */
export interface CartItemVM {
    productId: number;
    productName: string;
    price: number;
    quantity: number;
    subtotal: number;
}
/**
 * TransactionView — DOM manipulation untuk halaman kasir (transaksi).
 * Pattern sama: View menerima callback dari Controller, tanpa business logic.
 */
export declare class TransactionView {
    private productSelect;
    private qtyInput;
    private cartBody;
    private cartTotalEl;
    private receiptPre;
    private historyBody;
    private messageDiv;
    private onAddToCart;
    private onRemoveItem;
    /** Dipanggil saat tombol "Proses Transaksi" ditekan — Controller membuka PaymentModal. */
    private onProcess;
    constructor(onAddToCart: (productId: number, quantity: number) => void, onRemoveItem: (productId: number) => void, onProcess: () => void);
    /** Isi dropdown produk (nama + stok tersisa). */
    renderProductOptions(products: ProductDTO[]): void;
    renderCart(items: CartItemVM[], total: number): void;
    renderHistory(transactions: TransactionDTO[]): void;
    showReceipt(receipt: string): void;
    hideReceipt(): void;
    resetInputs(): void;
    showSuccess(message: string): void;
    /** Pesan error dari Backend (validasi stok, uang kurang, dsb). */
    showError(message: string): void;
    private escapeHtml;
}
//# sourceMappingURL=TransactionView.d.ts.map