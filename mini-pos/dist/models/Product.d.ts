import { BaseModel } from "./BaseModel";
export declare class Product extends BaseModel {
    private _sku;
    private _name;
    private _price;
    private _stock;
    private _categoryId;
    private _description;
    private _minStock;
    private _isActive;
    constructor(id: number, sku: string, name: string, price: number, stock: number, categoryId: number, description?: string, minStock?: number);
    get sku(): string;
    get name(): string;
    get price(): number;
    get stock(): number;
    get categoryId(): number;
    get description(): string;
    get isActive(): boolean;
    get minStock(): number;
    get isLowStock(): boolean;
    set name(value: string);
    set price(value: number);
    set description(value: string);
    set categoryId(value: number);
    set minStock(value: number);
    /**
     * Mengurangi stok produk
     * Validasi: quantity harus positif dan tidak melebiki stok tersedia.
     */
    reduceStock(qty: number): void;
    /**
     * Menambah stok produk (restock).
     */
    addStock(qty: number): void;
    deactivate(): void;
    active(): void;
    toDisplayString(index: number): string;
    toDetailString(): string;
    toString(): string;
}
//# sourceMappingURL=Product.d.ts.map