export interface PaymentResult {
    success: boolean;
    message: string;
    transactionCode: string;
    changeAmount?: number;
}
export interface PaymentStrategy {
    readonly methodName: string;
    /**
     * Proses pembayaran dengan jumlah tertentu
     * @param amount Jumlah yang harus dibayar(dalam rupiah)
     * @returns PaymentResult berisi status dan detail pembayaran
     */
    processPayment(amount: number): PaymentResult;
    /**
     * Validasi apakah pembayaran bisa dilakukan
     * @param amount jumlah yang akan di validasi
     * @returns true jika pembayaran valid/bisa dilakikan
     */
    validatePayment(amount: number): boolean;
}
//# sourceMappingURL=PaymentStrategy.d.ts.map