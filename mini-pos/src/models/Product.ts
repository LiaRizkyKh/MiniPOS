import { BaseModel } from "./BaseModel";

export class Product extends BaseModel{
    private _sku: string;
    private _name: string;
    private _price: number;
    private _stock: number;
    private _categoryId: number;
    private _description: string;
    private _minStock: number;
    private _isActive: boolean = true;

    constructor(
        id: number,
        sku: string,
        name: string,
        price: number,
        stock: number,
        categoryId: number,
        description: string = "",
        minStock: number = 5
    ) {
        super(id);
        if (!sku || sku.trim().length === 0) throw new Error("SKU tidak boleh kosong");
        if (!name || name.trim().length === 0) throw new Error("Nama produk tidak boleh kosong");
        if (price <= 0) throw new Error("Harga harus lebih dari 0");
        if (stock < 0) throw new Error("Stok tidak boleh negatif");
        if (categoryId <= 0) throw new Error("Category ID harus lebih dari 0");
        if (minStock < 0) throw new Error("Batas minimum stok tidak boleh negatif");

        this._sku = sku.trim().toUpperCase();
        this._name = name.trim();
        this._price = price;
        this._stock = stock;
        this._categoryId = categoryId;
        this._description = description.trim();
        this._minStock = minStock;
    }

    // Getter
    get sku(): string { return this._sku }
    get name(): string { return this._name }
    get price(): number { return this._price }
    get stock(): number { return this._stock }
    get categoryId(): number { return this._categoryId }
    get description(): string { return this._description }
    get isActive(): boolean { return this._isActive }
    get minStock(): number { return this._minStock }
    // Low stock kini relatif terhadap batas minimum per produk (Topik B),
    // bukan lagi angka hardcoded 5.
    get isLowStock(): boolean { return this._stock <= this._minStock; }

    // Setter 
    set name(value: string) {
        if (!value || value.trim().length === 0) throw new Error("Nama produk tidak boleh kosong");
        this._name = value.trim();
    }

    set price(value: number) {
        if (value <= 0) throw new Error("Harga harus lebih dari 0");
        this._price = value;
    }

    set description(value: string) {
        this._description = value.trim();
    }

    set categoryId(value: number) {
        if (value <= 0) throw new Error("Category ID harus lebih dari 0");
        this._categoryId = value;
    }

    set minStock(value: number) {
        if (value < 0) throw new Error("Batas minimum stok tidak boleh negatif");
        this._minStock = value;
    }

    /**
     * Mengurangi stok produk
     * Validasi: quantity harus positif dan tidak melebiki stok tersedia.
     */
    reduceStock(qty: number): void {
        if (qty <= 0) throw new Error("Quantity harus positif");
        if (qty > this._stock) {
            throw new Error(
                `Stok tidak cukup: diminta ${qty}, tersedia ${this._stock}`
            );
        }
        this._stock -= qty;
    }

    /**
     * Menambah stok produk (restock).
     */
    addStock(qty: number): void {
        if (qty <= 0) throw new Error("Quantity harus positif");
        this._stock += qty;
    }

    deactivate(): void{
        this._isActive = false;
    }
    active(): void {
        this._isActive = true;
    }

    toDisplayString(index: number): string {
        const stockWarning = this.isLowStock ? "-" : "";
        return `${index}. ${this._name} | Rp ${this._price.toLocaleString("id-ID")} | Stok: ${this._stock}${stockWarning}`;
    }

    toDetailString(){
        return [
            `ID             : ${this.id}`,
            `SKU            : ${this._sku}`,
            `Nama           : ${this._name}`,
            `Harga          : ${this._price.toLocaleString("id-ID")}`,
            `Stok           : ${this._stock}${this.isLowStock ? " (LOW STOCK)" : ""}`,
            `Min. Stok      : ${this._minStock}`,
            `Kategori       : ${this._categoryId}`,
            `Deskripsi      : ${this._description || "-"}`,
            `Status         : ${this._isActive ? "Active" : "Inactive"}`,
            `Dibuat         : ${this.createdAt.toLocaleString("id-ID")}`,
        ].join("\n");
    }

    override toString(): string {
        return this.toDetailString();
    }

}
