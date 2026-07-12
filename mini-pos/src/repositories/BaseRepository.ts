import { BaseModel } from "../models/BaseModel";

export abstract class BaseRepository<T extends BaseModel> {
    protected items: T[] = [];

    /**
     * Menambahkan item baru ke repository
     */
    add(item: T): void{
        //Cek duplikasi ID
        if (this.items.some(existing => existing.id === item.id)) {
            throw new Error(`Item dengan ID ${item.id} sudah ada`);
        }
        this.items.push(item);
    }

    /**
     * Mencari item berdasarkan ID.
     * @returns item jika ditemukan, undefined jika tidak
     */
    findById(id: number): T | undefined {
        return this.items.find(item => item.id === id);
    }

    /**
     * Mengambil semua item.
     * Mengembalikan copy array untuk mencegah modifikasi langsung
     */
    getAll(): T[] {
        return [...this.items]; //Spread operator - return copy, bukan reference
    }

    /**
     * Menghapus item berdasarkan ID
     * @returns true jika berhasil dihapus, false jika tidak ditemukan
     */
    delete(id: number): boolean {
        const index = this.items.findIndex(item => item.id === id);
        if (index === -1) return false;
        this.items.splice(index, 1);
        return true;
    }

    /**
     * Menghitung jumlah item dalam repository
     */
    count(): number {
        return this.items.length;
    }

    /**
     * Abstract method - HARUS diimplementasikan oleh setiap subclass
     * Setiap entity punya cara search yang berbeda
     */
    abstract search(keyword: string): T[];
}