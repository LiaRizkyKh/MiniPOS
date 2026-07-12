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
export class Purchase extends BaseModel {
    private _code: string;
    private _supplierId: number;
    private _userId: number;
    private _items: PurchaseDetail[];
    private _totalCost: number;
    private _note: string;
    private _purchaseDate: Date;

    constructor(
        id: number,
        code: string,
        supplierId: number,
        userId: number,
        items: PurchaseDetail[],
        totalCost: number,
        note: string = "",
        purchaseDate: Date = new Date()
    ) {
        super(id);
        if (!code || code.trim().length === 0) throw new Error("Kode pembelian tidak boleh kosong");
        if (supplierId <= 0) throw new Error("Supplier ID harus lebih dari 0");
        if (userId <= 0) throw new Error("User ID harus lebih dari 0");
        if (items.length === 0) throw new Error("Pembelian harus memiliki minimal 1 item");
        if (totalCost < 0) throw new Error("Total biaya tidak boleh negatif");

        this._code = code.trim();
        this._supplierId = supplierId;
        this._userId = userId;
        this._items = items;
        this._totalCost = totalCost;
        this._note = note.trim();
        this._purchaseDate = purchaseDate;
    }

    // Getter
    get code(): string { return this._code }
    get supplierId(): number { return this._supplierId }
    get userId(): number { return this._userId }
    get items(): PurchaseDetail[] { return this._items }
    get totalCost(): number { return this._totalCost }
    get note(): string { return this._note }
    get purchaseDate(): Date { return this._purchaseDate }

    /** Total jumlah unit barang yang diterima pada pembelian ini. */
    get totalQuantity(): number {
        return this._items.reduce((sum, item) => sum + item.quantity, 0);
    }

    override toString(): string {
        return `[Purchase#${this.id}] ${this._code} — Rp ${this._totalCost.toLocaleString("id-ID")}`;
    }
}
