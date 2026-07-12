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
export declare class StockMovement extends BaseModel {
    private _productId;
    private _movementType;
    private _quantityChange;
    private _stockBefore;
    private _stockAfter;
    private _referenceType;
    private _referenceCode;
    private _note;
    private _userId;
    private _movementDate;
    constructor(id: number, productId: number, movementType: MovementType, quantityChange: number, stockBefore: number, stockAfter: number, referenceType: MovementReferenceType, referenceCode?: string, note?: string, userId?: number | null, movementDate?: Date);
    get productId(): number;
    get movementType(): MovementType;
    get quantityChange(): number;
    get stockBefore(): number;
    get stockAfter(): number;
    get referenceType(): MovementReferenceType;
    get referenceCode(): string;
    get note(): string;
    get userId(): number | null;
    get movementDate(): Date;
    toString(): string;
}
//# sourceMappingURL=StockMovement.d.ts.map