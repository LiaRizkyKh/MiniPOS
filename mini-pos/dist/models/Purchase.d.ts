import { BaseModel } from "./BaseModel";
/** Satu baris item pada pembelian — snapshot nama & harga beli saat itu. */
export interface PurchaseDetail {
    productId: number;
    productName: string;
    unitCost: number;
    quantity: number;
    subtotal: number;
}
/**
 * Purchase — pembelian / penerimaan stok dari supplier
 * (Topik B: Modul Inventory & Supplier). Pola sama dengan Transaction.
 */
export declare class Purchase extends BaseModel {
    private _code;
    private _supplierId;
    private _userId;
    private _items;
    private _totalCost;
    private _note;
    private _purchaseDate;
    constructor(id: number, code: string, supplierId: number, userId: number, items: PurchaseDetail[], totalCost: number, note?: string, purchaseDate?: Date);
    get code(): string;
    get supplierId(): number;
    get userId(): number;
    get items(): PurchaseDetail[];
    get totalCost(): number;
    get note(): string;
    get purchaseDate(): Date;
    /** Total jumlah unit barang yang diterima pada pembelian ini. */
    get totalQuantity(): number;
    toString(): string;
}
//# sourceMappingURL=Purchase.d.ts.map