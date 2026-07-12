"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QRISPayment = void 0;
/**
 * Pembayaran QRIS (simulasi).
 * Dalam implementasi nyata, ini akan generate QR code dan menunggu konfirmasi.
 * Untuk praktikum, kita simulasikan pembayaran selalu berhasil.
 */
class QRISPayment {
    methodName = "QRIS";
    validatePayment(amount) {
        // QRIS selalu valid selama jumlah > 0
        // (dalam realita, ada limit transaksi QRIS)
        return amount > 0 && amount <= 5_000_000; // Simulasi limit QRIS 5 juta
    }
    processPayment(amount) {
        if (amount <= 0) {
            return {
                success: false,
                message: "Jumlah pembayaran harus lebih dari 0",
                transactionCode: ""
            };
        }
        if (!this.validatePayment(amount)) {
            return {
                success: false,
                message: `Transaksi QRIS maksimal Rp 5.000.000.` +
                    `Jumlah: Rp ${amount.toLocaleString("id-ID")} `,
                transactionCode: "",
            };
        }
        // Simulasi: generate QR payload dan auto-success
        const transactionCode = `QR-${Date.now()}`;
        return {
            success: true,
            message: `QRIS Rp ${amount.toLocaleString("id-ID")} - pembayaran dikonfirmasi.  ` +
                `QR Payload: ${transactionCode}`,
            transactionCode,
        };
    }
}
exports.QRISPayment = QRISPayment;
//# sourceMappingURL=QRISPayment.js.map