import Database from "better-sqlite3";
import { DatabaseConnection } from "../database/connection";
import { DatabaseError, NotFoundError } from "../errors/AppError";
import { User } from "../models/User";
import { Admin } from "../models/Admin";
import { Cashier } from "../models/Cashier";

interface UserRow {
    id: number;
    username: string;
    password: string;
    full_name: string;
    role: string;
    is_active: number;
}

/**
 * UserDbRepository — akses tabel users (SQLite, prepared statements).
 * Delete memakai soft-delete (is_active = 0) agar riwayat transaksi
 * milik user lama tetap valid.
 */
export class UserDbRepository {
    private db: Database.Database;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    private toModel(row: UserRow): User {
        const user = row.role === "ADMIN"
            ? new Admin(row.id, row.username, row.password, row.full_name)
            : new Cashier(row.id, row.username, row.password, row.full_name);
        if (!row.is_active) {
            user.deactive();
        }
        return user;
    }

    findAll(): User[] {
        const rows = this.db.prepare(
            "SELECT * FROM users ORDER BY username"
        ).all() as UserRow[];
        return rows.map(row => this.toModel(row));
    }

    findById(id: number): User {
        const row = this.db.prepare(
            "SELECT * FROM users WHERE id = ?"
        ).get(id) as UserRow | undefined;

        if (!row) {
            throw new NotFoundError(`User #${id} tidak ditemukan`);
        }
        return this.toModel(row);
    }

    findByUsername(username: string): User | null {
        const row = this.db.prepare(
            "SELECT * FROM users WHERE username = ?"
        ).get(username.trim().toLowerCase()) as UserRow | undefined;
        return row ? this.toModel(row) : null;
    }

    create(username: string, passwordHash: string, fullName: string, role: string): User {
        try {
            const result = this.db.prepare(
                `INSERT INTO users (username, password, full_name, role)
                 VALUES (?, ?, ?, ?)`
            ).run(username.trim().toLowerCase(), passwordHash, fullName.trim(), role);

            return this.findById(result.lastInsertRowid as number);
        } catch (err: any) {
            throw new DatabaseError("Gagal menyimpan user", err);
        }
    }

    update(id: number, fields: { fullName?: string; role?: string; passwordHash?: string }): User {
        this.findById(id); // pastikan ada (NotFoundError jika tidak)

        try {
            if (fields.fullName !== undefined) {
                this.db.prepare("UPDATE users SET full_name = ? WHERE id = ?")
                    .run(fields.fullName.trim(), id);
            }
            if (fields.role !== undefined) {
                this.db.prepare("UPDATE users SET role = ? WHERE id = ?")
                    .run(fields.role, id);
            }
            if (fields.passwordHash !== undefined) {
                this.db.prepare("UPDATE users SET password = ? WHERE id = ?")
                    .run(fields.passwordHash, id);
            }
            return this.findById(id);
        } catch (err: any) {
            throw new DatabaseError(`Gagal mengubah user #${id}`, err);
        }
    }

    /** Soft delete — user nonaktif tidak bisa login lagi. */
    deactivate(id: number): void {
        this.findById(id);
        try {
            this.db.prepare("UPDATE users SET is_active = 0 WHERE id = ?").run(id);
        } catch (err: any) {
            throw new DatabaseError(`Gagal menonaktifkan user #${id}`, err);
        }
    }
}
