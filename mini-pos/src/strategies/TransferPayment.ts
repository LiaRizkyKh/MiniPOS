import { PaymentStrategy, PaymentResult } from "../interfaces/PaymentStrategy";

export class TransferPayment implements PaymentStrategy {
    readonly methodName = "TRANSFER";
    private bankName: string;

    static readonly SUPPORTED_BANKS = ["BCA", "BNI", "BRI", "MANDIRI"];

    // Format VA per bank: prefix unik + panjang total digit VA
    private static readonly BANK_VA_FORMAT: Record<string, { prefix: string; length: number }> = {
        BCA:     { prefix: "70012",  length: 11 },
        BNI:     { prefix: "8808",   length: 16 },
        BRI:     { prefix: "88810",  length: 15 },
        MANDIRI: { prefix: "70012",  length: 16 },
    };

    constructor(bankName: string = "BCA") {
        const upper = bankName.toUpperCase();
        if (!TransferPayment.SUPPORTED_BANKS.includes(upper)) {
            throw new Error(
                `Bank '${bankName}' tidak didukung. ` +
                `Pilihan: ${TransferPayment.SUPPORTED_BANKS.join(", ")}`
            );
        }
        this.bankName = upper;
    }

    validatePayment(amount: number): boolean {
        return amount > 0;
    }

    processPayment(amount: number): PaymentResult {
        if (amount <= 0) {
            return {
                success: false,
                message: "Jumlah pembayaran harus lebih dari 0",
                transactionCode: ""
            };
        }

        const vaNumber = this.generateVANumber();
        const transactionCode = `TRF-${Date.now()}`;

        return {
            success: true,
            message: `Transfer ${this.bankName} berhasil. VA: ${vaNumber} | Jumlah: Rp ${amount.toLocaleString("id-ID")}`,
            transactionCode,
        };
    }

    private generateVANumber(): string {
        const fmt = TransferPayment.BANK_VA_FORMAT[this.bankName]!;
        const suffixLen = fmt.length - fmt.prefix.length;
        const suffix = Math.floor(Math.random() * Math.pow(10, suffixLen))
                           .toString()
                           .padStart(suffixLen, "0");
        return `${fmt.prefix}${suffix}`;
    }
}
