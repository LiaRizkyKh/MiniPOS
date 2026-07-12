/**
 * Data pembayaran yang dipilih user di modal.
 *
 * CATATAN ADAPTASI: pada modul PDF, modal mengembalikan PaymentStrategy
 * langsung (PaymentFactory.create di frontend). Di project ini pembayaran
 * diproses di BACKEND (server membuat strategy via PaymentFactory di
 * endpoint /api/transactions/process), sehingga modal cukup mengumpulkan
 * pilihan user lalu Controller mengirimnya lewat HTTP.
 */
export interface PaymentData {
    method: "CASH" | "QRIS" | "TRANSFER";
    cashReceived?: number;
    bankName?: string;
}
/**
 * PaymentModal — modal dialog untuk memilih dan memproses pembayaran.
 */
export declare class PaymentModal {
    private modalEl;
    private qrService;
    /**
     * Tampilkan modal pembayaran.
     * @param totalAmount Total yang harus dibayar
     * @param onConfirm Callback saat pembayaran dikonfirmasi
     */
    show(totalAmount: number, onConfirm: (payment: PaymentData) => void): void;
    /**
     * Tutup dan hapus modal.
     */
    close(): void;
}
//# sourceMappingURL=PaymentModal.d.ts.map