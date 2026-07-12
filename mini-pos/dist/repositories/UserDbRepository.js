"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserDbRepository = void 0;
const connection_1 = require("../database/connection");
const AppError_1 = require("../errors/AppError");
const Admin_1 = require("../models/Admin");
const Cashier_1 = require("../models/Cashier");
/**
 * UserDbRepository — akses tabel users (SQLite, prepared statements).
 * Delete memakai soft-delete (is_active = 0) agar riwayat transaksi
 * milik user lama tetap valid.
 */
class UserDbRepository {
    db;
    constructor() {
        this.db = connection_1.DatabaseConnection.getInstance();
    }
    toModel(row) {
        const user = row.role === "ADMIN"
            ? new Admin_1.Admin(row.id, row.username, row.password, row.full_name)
            : new Cashier_1.Cashier(row.id, row.username, row.password, row.full_name);
        if (!row.is_active) {
            user.deactive();
        }
        return user;
    }
    findAll() {
        const rows = this.db.prepare("SELECT * FROM users ORDER BY username").all();
        return rows.map(row => this.toModel(row));
    }
    findById(id) {
        const row = this.db.prepare("SELECT * FROM users WHERE id = ?").get(id);
        if (!row) {
            throw new AppError_1.NotFoundError(`User #${id} tidak ditemukan`);
        }
        return this.toModel(row);
    }
    findByUsername(username) {
        const row = this.db.prepare("SELECT * FROM users WHERE username = ?").get(username.trim().toLowerCase());
        return row ? this.toModel(row) : null;
    }
    create(username, passwordHash, fullName, role) {
        try {
            const result = this.db.prepare(`INSERT INTO users (username, password, full_name, role)
                 VALUES (?, ?, ?, ?)`).run(username.trim().toLowerCase(), passwordHash, fullName.trim(), role);
            return this.findById(result.lastInsertRowid);
        }
        catch (err) {
            throw new AppError_1.DatabaseError("Gagal menyimpan user", err);
        }
    }
    update(id, fields) {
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
        }
        catch (err) {
            throw new AppError_1.DatabaseError(`Gagal mengubah user #${id}`, err);
        }
    }
    /** Soft delete — user nonaktif tidak bisa login lagi. */
    deactivate(id) {
        this.findById(id);
        try {
            this.db.prepare("UPDATE users SET is_active = 0 WHERE id = ?").run(id);
        }
        catch (err) {
            throw new AppError_1.DatabaseError(`Gagal menonaktifkan user #${id}`, err);
        }
    }
}
exports.UserDbRepository = UserDbRepository;
//# sourceMappingURL=UserDbRepository.js.map