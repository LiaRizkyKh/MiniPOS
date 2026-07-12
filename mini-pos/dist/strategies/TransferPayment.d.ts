import { PaymentStrategy, PaymentResult } from "../interfaces/PaymentStrategy";
export declare class TransferPayment implements PaymentStrategy {
    readonly methodName = "TRANSFER";
    private bankName;
    static readonly SUPPORTED_BANKS: string[];
    private static readonly BANK_VA_FORMAT;
    constructor(bankName?: string);
    validatePayment(amount: number): boolean;
    processPayment(amount: number): PaymentResult;
    private generateVANumber;
}
//# sourceMappingURL=TransferPayment.d.ts.map