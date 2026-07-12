import { BaseModel } from "../models/BaseModel";
export declare abstract class BaseRepository<T extends BaseModel> {
    protected items: T[];
    /**
     * Menambahkan item baru ke repository
     */
    add(item: T): void;
    /**
     * Mencari item berdasarkan ID.
     * @returns item jika ditemukan, undefined jika tidak
     */
    findById(id: number): T | undefined;
    /**
     * Mengambil semua item.
     * Mengembalikan copy array untuk mencegah modifikasi langsung
     */
    getAll(): T[];
    /**
     * Menghapus item berdasarkan ID
     * @returns true jika berhasil dihapus, false jika tidak ditemukan
     */
    delete(id: number): boolean;
    /**
     * Menghitung jumlah item dalam repository
     */
    count(): number;
    /**
     * Abstract method - HARUS diimplementasikan oleh setiap subclass
     * Setiap entity punya cara search yang berbeda
     */
    abstract search(keyword: string): T[];
}
//# sourceMappingURL=BaseRepository.d.ts.map