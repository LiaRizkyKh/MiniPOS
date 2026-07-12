import { PaymentStrategy } from "../interfaces/PaymentStrategy";
import { CashPayment } from "./CashPayment";
import { QRISPayment } from "./QRISPayment";
import { TransferPayment } from "./TransferPayment";

/**
 * Options yang bisa diberikan saat membuat payment strategy.
 */
interface PaymentOptions {
    cashReceived?: number;
    bankName?: string;
}

/**
 * Factory class untuk membuat PaymentStrategy
 * 
 * Keuntungan:
 * - Client code tidak perlu tahu concrete class mana yang dipakai
 * - Menambah payment method baru cukup edit di sini + buat class baru
 * - Return type selalu PaymentStrategy (interface), bukan concrete type
 */
export class PaymentFactory {
    static create(method: string, options: PaymentOptions = {}): PaymentStrategy {
        switch (method.toUpperCase()) {
            case "CASH":
                if (options.cashReceived === undefined) {
                    throw new Error("Cash payment membutuhkan 'cashReceived'");
                }
                return new CashPayment(options.cashReceived);

            case "QRIS":
                return new QRISPayment();
            
            case "TRANSFER":
                return new TransferPayment(options.bankName);

            default: 
                throw new Error(
                    `Payment method '${method}' tidak dikenal. ` +
                    `Pilihan: CASH, QRIS, TRANSFER`
                )
        }
    }

    static getAvailableMethods(): string[] {
        return ["CASH", "QRIS", "TRANSFER"];
    }
}


