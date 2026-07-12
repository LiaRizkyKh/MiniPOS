import { BaseModel } from "./BaseModel";

export type MovementType = "IN" | "OUT" | "ADJUSTMENT";
export type MovementReferenceType = "SALE" | "SALE_CANCEL" | "PURCHASE" | "ADJUSTMENT" | "INITIAL";

/**
 * StockMovement — satu baris buku besar (ledger) perubahan stok
 * (Topik B: Modul Inventory & Supplier).
 *
 * Setiap perubahan stok (penjualan, pembelian, penyesuaian) WAJIB
 * tercatat sebagai satu baris movement, di dalam database transaction
 * yang sama dengan perubahan stoknya (atomik).
 */
export class StockMovement extends BaseModel {
    private _productId: number;
    private _movementType: MovementType;
    private _quantityChange: number;
    private _stockBefore: number;
    private _stockAfter: number;
    private _referenceType: MovementReferenceType;
    private _referenceCode: string;
    private _note: string;
    private _userId: number | null;
    private _movementDate: Date;

    constructor(
        id: number,
        productId: number,
        movementType: MovementType,
        quantityChange: number,
        stockBefore: number,
        stockAfter: number,
        referenceType: MovementReferenceType,
        referenceCode: string = "",
        note: string = "",
        userId: number | null = null,
        movementDate: Date = new Date()
    ) {
        super(id);
        if (productId <= 0) throw new Error("Product ID harus lebih dari 0");
        if (quantityChange === 0) throw new Error("Perubahan stok tidak boleh 0");
        if (stockBefore < 0 || stockAfter < 0) throw new Error("Stok tidak boleh negatif");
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
    get productId(): number { return this._productId }
    get movementType(): MovementType { return this._movementType }
    get quantityChange(): number { return this._quantityChange }
    get stockBefore(): number { return this._stockBefore }
    get stockAfter(): number { return this._stockAfter }
    get referenceType(): MovementReferenceType { return this._referenceType }
    get referenceCode(): string { return this._referenceCode }
    get note(): string { return this._note }
    get userId(): number | null { return this._userId }
    get movementDate(): Date { return this._movementDate }

    override toString(): string {
        const sign = this._quantityChange > 0 ? "+" : "";
        return `[Movement#${this.id}] produk ${this._productId}: ${sign}${this._quantityChange} (${this._stockBefore} → ${this._stockAfter}) ${this._referenceType}`;
    }
}
