"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Transaction = void 0;
const BaseModel_1 = require("./BaseModel");
// type PaymentMethod = "CASH" | "QRIS" | "TRANSFER";
// type TransactionStatus = "PENDING" | "SUCCESS" | "FAILED";
class Transaction extends BaseModel_1.BaseModel {
    _code;
    _userId;
    _items;
    _totalAmount;
    _paymentMethod;
    _status;
    _transactionDate;
    constructor(id, code, userId, items, totalAmount, paymentMethod, status = "SUCCESS", transactionDate = new Date()) {
        super(id);
        this._code = code;
        this._userId = userId;
        this._items = [...items]; //Copy array
        this._totalAmount = totalAmount;
        this._paymentMethod = paymentMethod;
        this._status = status;
        this._transactionDate = transactionDate;
    }
    get code() { return this._code; }
    get userId() { return this._userId; }
    get items() { return [...this._items]; }
    get totalAmount() { return this._totalAmount; }
    get paymentMethod() { return this._paymentMethod; }
    get status() { return this._status; }
    get transactionDate() { return this._transactionDate; }
    toString() {
        return `[TRX#${this.id}] ${this._code} | Rp ${this._totalAmount.toLocaleString("id-ID")} | ` +
            `${this._paymentMethod} | ${this._status}`;
    }
}
exports.Transaction = Transaction;
//# sourceMappingURL=Transaction.js.map