import { PaymentStrategy, PaymentResult } from "../interfaces/PaymentStrategy";
/**
 * Pembayaran QRIS (simulasi).
 * Dalam implementasi nyata, ini akan generate QR code dan menunggu konfirmasi.
 * Untuk praktikum, kita simulasikan pembayaran selalu berhasil.
 */
export declare class QRISPayment implements PaymentStrategy {
    readonly methodName = "QRIS";
    validatePayment(amount: number): boolean;
    processPayment(amount: number): PaymentResult;
}
//# sourceMappingURL=QRISPayment.d.ts.map