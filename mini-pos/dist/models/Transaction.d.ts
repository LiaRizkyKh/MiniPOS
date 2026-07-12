import { BaseModel } from "./BaseModel";
export interface TransactionDetail {
    productId: number;
    productName: string;
    price: number;
    quantity: number;
    subtotal: number;
}
export declare class Transaction extends BaseModel {
    private _code;
    private _userId;
    private _items;
    private _totalAmount;
    private _paymentMethod;
    private _status;
    private _transactionDate;
    constructor(id: number, code: string, userId: number, items: TransactionDetail[], totalAmount: number, paymentMethod: string, status?: string, transactionDate?: Date);
    get code(): string;
    get userId(): number;
    get items(): TransactionDetail[];
    get totalAmount(): number;
    get paymentMethod(): string;
    get status(): string;
    get transactionDate(): Date;
    toString(): string;
}
//# sourceMappingURL=Transaction.d.ts.map