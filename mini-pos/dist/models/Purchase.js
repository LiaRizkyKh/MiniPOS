"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Purchase = void 0;
const BaseModel_1 = require("./BaseModel");
/**
 * Purchase — pembelian / penerimaan stok dari supplier
 * (Topik B: Modul Inventory & Supplier). Pola sama dengan Transaction.
 */
class Purchase extends BaseModel_1.BaseModel {
    _code;
    _supplierId;
    _userId;
    _items;
    _totalCost;
    _note;
    _purchaseDate;
    constructor(id, code, supplierId, userId, items, totalCost, note = "", purchaseDate = new Date()) {
        super(id);
        if (!code || code.trim().length === 0)
            throw new Error("Kode pembelian tidak boleh kosong");
        if (supplierId <= 0)
            throw new Error("Supplier ID harus lebih dari 0");
        if (userId <= 0)
            throw new Error("User ID harus lebih dari 0");
        if (items.length === 0)
            throw new Error("Pembelian harus memiliki minimal 1 item");
        if (totalCost < 0)
            throw new Error("Total biaya tidak boleh negatif");
        this._code = code.trim();
        this._supplierId = supplierId;
        this._userId = userId;
        this._items = items;
        this._totalCost = totalCost;
        this._note = note.trim();
        this._purchaseDate = purchaseDate;
    }
    // Getter
    get code() { return this._code; }
    get supplierId() { return this._supplierId; }
    get userId() { return this._userId; }
    get items() { return this._items; }
    get totalCost() { return this._totalCost; }
    get note() { return this._note; }
    get purchaseDate() { return this._purchaseDate; }
    /** Total jumlah unit barang yang diterima pada pembelian ini. */
    get totalQuantity() {
        return this._items.reduce((sum, item) => sum + item.quantity, 0);
    }
    toString() {
        return `[Purchase#${this.id}] ${this._code} — Rp ${this._totalCost.toLocaleString("id-ID")}`;
    }
}
exports.Purchase = Purchase;
//# sourceMappingURL=Purchase.js.map