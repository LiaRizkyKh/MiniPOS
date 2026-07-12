import { PaymentStrategy, PaymentResult } from "../interfaces/PaymentStrategy";
/**
 * Pembayaran tunai (cash).
 * Memvalidasi apakah uang yang diterima cukup dan menghitung kembalian.
 */
export declare class CashPayment implements PaymentStrategy {
    readonly methodName: string;
    private cashReceived;
    constructor(cashReceived: number);
    validatePayment(amount: number): boolean;
    processPayment(amount: number): PaymentResult;
}
//# sourceMappingURL=CashPayment.d.ts.map