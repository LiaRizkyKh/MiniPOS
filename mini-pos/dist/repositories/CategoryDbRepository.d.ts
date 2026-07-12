import { Category } from "../models/Category";
/**
 * CategoryDbRepository — repository kategori berbasis SQLite.
 * (Pengganti CategoryRepository in-memory dari praktikum awal.)
 */
export declare class CategoryDbRepository {
    private db;
    constructor();
    findAll(): Category[];
    findById(id: number): Category;
    /**
     * Hitung jumlah produk aktif per kategori (untuk tabel kategori).
     */
    countProducts(categoryId: number): number;
    create(data: {
        name: string;
        description?: string;
    }): Category;
    update(id: number, data: {
        name?: string;
        description?: string;
    }): Category;
    delete(id: number): void;
    private mapToCategory;
}
//# sourceMappingURL=CategoryDbRepository.d.ts.map