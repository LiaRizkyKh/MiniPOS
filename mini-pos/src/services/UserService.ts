import { createHash } from "node:crypto";
import { ValidationError } from "../errors/AppError";
import { User } from "../models/User";
import { UserDbRepository } from "../repositories/UserDbRepository";

/**
 * UserService — business logic manajemen user (fitur admin).
 * Validasi input di sini; persistence di UserDbRepository.
 */
export class UserService {
    private static readonly VALID_ROLES = ["ADMIN", "CASHIER"];

    constructor(private userRepo: UserDbRepository) {}

    private hashPassword(plain: string): string {
        return createHash("sha256").update(plain).digest("hex");
    }

    private validateRole(role: string): string {
        const normalized = String(role ?? "").trim().toUpperCase();
        if (!UserService.VALID_ROLES.includes(normalized)) {
            throw new ValidationError(
                `Role '${role}' tidak valid. Pilihan: ${UserService.VALID_ROLES.join(", ")}`
            );
        }
        return normalized;
    }

    getAllUsers(): User[] {
        return this.userRepo.findAll();
    }

    createUser(data: { username?: string; password?: string; fullName?: string; role?: string }): User {
        const username = String(data.username ?? "").trim().toLowerCase();
        const password = String(data.password ?? "");
        const fullName = String(data.fullName ?? "").trim();
        const role = this.validateRole(String(data.role ?? ""));

        if (username.length < 3) {
            throw new ValidationError("Username minimal 3 karakter");
        }
        if (password.length < 6) {
            throw new ValidationError("Password minimal 6 karakter");
        }
        if (fullName.length === 0) {
            throw new ValidationError("Nama lengkap tidak boleh kosong");
        }
        if (this.userRepo.findByUsername(username)) {
            throw new ValidationError(`Username '${username}' sudah dipakai`);
        }

        return this.userRepo.create(username, this.hashPassword(password), fullName, role);
    }

    updateUser(id: number, data: { fullName?: string; role?: string; password?: string }): User {
        const fields: { fullName?: string; role?: string; passwordHash?: string } = {};

        if (data.fullName !== undefined) {
            const fullName = String(data.fullName).trim();
            if (fullName.length === 0) {
                throw new ValidationError("Nama lengkap tidak boleh kosong");
            }
            fields.fullName = fullName;
        }
        if (data.role !== undefined && String(data.role).trim() !== "") {
            fields.role = this.validateRole(String(data.role));
        }
        if (data.password !== undefined && String(data.password) !== "") {
            if (String(data.password).length < 6) {
                throw new ValidationError("Password minimal 6 karakter");
            }
            fields.passwordHash = this.hashPassword(String(data.password));
        }

        return this.userRepo.update(id, fields);
    }

    deleteUser(id: number): void {
        this.userRepo.deactivate(id);
    }
}
