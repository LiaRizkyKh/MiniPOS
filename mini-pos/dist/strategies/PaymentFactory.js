"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentFactory = void 0;
const CashPayment_1 = require("./CashPayment");
const QRISPayment_1 = require("./QRISPayment");
const TransferPayment_1 = require("./TransferPayment");
/**
 * Factory class untuk membuat PaymentStrategy
 *
 * Keuntungan:
 * - Client code tidak perlu tahu concrete class mana yang dipakai
 * - Menambah payment method baru cukup edit di sini + buat class baru
 * - Return type selalu PaymentStrategy (interface), bukan concrete type
 */
class PaymentFactory {
    static create(method, options = {}) {
        switch (method.toUpperCase()) {
            case "CASH":
                if (options.cashReceived === undefined) {
                    throw new Error("Cash payment membutuhkan 'cashReceived'");
                }
                return new CashPayment_1.CashPayment(options.cashReceived);
            case "QRIS":
                return new QRISPayment_1.QRISPayment();
            case "TRANSFER":
                return new TransferPayment_1.TransferPayment(options.bankName);
            default:
                throw new Error(`Payment method '${method}' tidak dikenal. ` +
                    `Pilihan: CASH, QRIS, TRANSFER`);
        }
    }
    static getAvailableMethods() {
        return ["CASH", "QRIS", "TRANSFER"];
    }
}
exports.PaymentFactory = PaymentFactory;
//# sourceMappingURL=PaymentFactory.js.map