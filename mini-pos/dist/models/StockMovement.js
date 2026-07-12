"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockMovement = void 0;
const BaseModel_1 = require("./BaseModel");
/**
 * StockMovement — satu baris buku besar (ledger) perubahan stok
 * (Topik B: Modul Inventory & Supplier).
 *
 * Setiap perubahan stok (penjualan, pembelian, penyesuaian) WAJIB
 * tercatat sebagai satu baris movement, di dalam database transaction
 * yang sama dengan perubahan stoknya (atomik).
 */
class StockMovement extends BaseModel_1.BaseModel {
    _productId;
    _movementType;
    _quantityChange;
    _stockBefore;
    _stockAfter;
    _referenceType;
    _referenceCode;
    _note;
    _userId;
    _movementDate;
    constructor(id, productId, movementType, quantityChange, stockBefore, stockAfter, referenceType, referenceCode = "", note = "", userId = null, movementDate = new Date()) {
        super(id);
        if (productId <= 0)
            throw new Error("Product ID harus lebih dari 0");
        if (quantityChange === 0)
            throw new Error("Perubahan stok tidak boleh 0");
        if (stockBefore < 0 || stockAfter < 0)
            throw new Error("Stok tidak boleh negatif");
        if (stockBefore + quantityChange !== stockAfter) {
            throw new Error("Ledger tidak konsisten: stock_before + perubahan harus = stock_after");
        }
        this._productId = productId;
        this._movementType = movementType;
        this._quantityChange = quantityChange;
        this._stockBefore = stockBefore;
        this._stockAfter = stockAfter;
        this._referenceType = referenceType;
        this._referenceCode = referenceCode.trim();
        this._note = note.trim();
        this._userId = userId;
        this._movementDate = movementDate;
    }
    // Getter (movement bersifat immutable — tidak ada setter)
    get productId() { return this._productId; }
    get movementType() { return this._movementType; }
    get quantityChange() { return this._quantityChange; }
    get stockBefore() { return this._stockBefore; }
    get stockAfter() { return this._stockAfter; }
    get referenceType() { return this._referenceType; }
    get referenceCode() { return this._referenceCode; }
    get note() { return this._note; }
    get userId() { return this._userId; }
    get movementDate() { return this._movementDate; }
    toString() {
        const sign = this._quantityChange > 0 ? "+" : "";
        return `[Movement#${this.id}] produk ${this._productId}: ${sign}${this._quantityChange} (${this._stockBefore} → ${this._stockAfter}) ${this._referenceType}`;
    }
}
exports.StockMovement = StockMovement;
//# sourceMappingURL=StockMovement.js.map