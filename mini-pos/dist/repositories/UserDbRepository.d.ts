import { User } from "../models/User";
/**
 * UserDbRepository — akses tabel users (SQLite, prepared statements).
 * Delete memakai soft-delete (is_active = 0) agar riwayat transaksi
 * milik user lama tetap valid.
 */
export declare class UserDbRepository {
    private db;
    constructor();
    private toModel;
    findAll(): User[];
    findById(id: number): User;
    findByUsername(username: string): User | null;
    create(username: string, passwordHash: string, fullName: string, role: string): User;
    update(id: number, fields: {
        fullName?: string;
        role?: string;
        passwordHash?: string;
    }): User;
    /** Soft delete — user nonaktif tidak bisa login lagi. */
    deactivate(id: number): void;
}
//# sourceMappingURL=UserDbRepository.d.ts.map