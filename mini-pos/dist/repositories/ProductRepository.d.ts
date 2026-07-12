import { Product } from "../models/Product";
export declare class ProductRepository {
    private db;
    constructor();
    findAll(): Product[];
    findById(id: number): Product;
    findBySku(sku: string): Product | undefined;
    /**
     * Product CRUD
     */
    create(data: {
        sku: string;
        name: string;
        categoryId: number;
        price: number;
        stock: number;
        description?: string;
        minStock?: number;
    }): Product;
    update(id: number, data: {
        name?: string;
        price?: number;
        stock?: number;
        categoryId?: number;
        description?: string;
        minStock?: number;
    }): Product;
    delete(id: number): void;
    search(keyword: string): Product[];
    findByCategory(categoryId: number): Product[];
    /**
     * Produk dengan stok <= batas minimumnya sendiri (kolom min_stock,
     * Topik B) — bukan lagi ambang hardcoded 5.
     */
    findLowStock(): Product[];
    /**
     * Ubah stok dan kembalikan stok sebelum/sesudah — dipakai Service
     * untuk mencatat baris stock_movements tanpa query ulang (Topik B).
     */
    updateStock(id: number, quantityChange: number): {
        stockBefore: number;
        stockAfter: number;
    };
    /**
     * Peta id → nama SEMUA produk (termasuk yang sudah di-soft-delete) —
     * untuk melabeli riwayat stock_movements / pembelian lama (Topik B).
     */
    nameMap(): Map<number, string>;
    private mapToProduct;
}
//# sourceMappingURL=ProductRepository.d.ts.map