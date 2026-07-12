import { PaymentStrategy } from "../interfaces/PaymentStrategy";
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
export declare class PaymentFactory {
    static create(method: string, options?: PaymentOptions): PaymentStrategy;
    static getAvailableMethods(): string[];
}
export {};
//# sourceMappingURL=PaymentFactory.d.ts.map