"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseRepository = void 0;
class BaseRepository {
    items = [];
    /**
     * Menambahkan item baru ke repository
     */
    add(item) {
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
    findById(id) {
        return this.items.find(item => item.id === id);
    }
    /**
     * Mengambil semua item.
     * Mengembalikan copy array untuk mencegah modifikasi langsung
     */
    getAll() {
        return [...this.items]; //Spread operator - return copy, bukan reference
    }
    /**
     * Menghapus item berdasarkan ID
     * @returns true jika berhasil dihapus, false jika tidak ditemukan
     */
    delete(id) {
        const index = this.items.findIndex(item => item.id === id);
        if (index === -1)
            return false;
        this.items.splice(index, 1);
        return true;
    }
    /**
     * Menghitung jumlah item dalam repository
     */
    count() {
        return this.items.length;
    }
}
exports.BaseRepository = BaseRepository;
//# sourceMappingURL=BaseRepository.js.map