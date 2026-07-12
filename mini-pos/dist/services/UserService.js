"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const node_crypto_1 = require("node:crypto");
const AppError_1 = require("../errors/AppError");
/**
 * UserService — business logic manajemen user (fitur admin).
 * Validasi input di sini; persistence di UserDbRepository.
 */
class UserService {
    userRepo;
    static VALID_ROLES = ["ADMIN", "CASHIER"];
    constructor(userRepo) {
        this.userRepo = userRepo;
    }
    hashPassword(plain) {
        return (0, node_crypto_1.createHash)("sha256").update(plain).digest("hex");
    }
    validateRole(role) {
        const normalized = String(role ?? "").trim().toUpperCase();
        if (!UserService.VALID_ROLES.includes(normalized)) {
            throw new AppError_1.ValidationError(`Role '${role}' tidak valid. Pilihan: ${UserService.VALID_ROLES.join(", ")}`);
        }
        return normalized;
    }
    getAllUsers() {
        return this.userRepo.findAll();
    }
    createUser(data) {
        const username = String(data.username ?? "").trim().toLowerCase();
        const password = String(data.password ?? "");
        const fullName = String(data.fullName ?? "").trim();
        const role = this.validateRole(String(data.role ?? ""));
        if (username.length < 3) {
            throw new AppError_1.ValidationError("Username minimal 3 karakter");
        }
        if (password.length < 6) {
            throw new AppError_1.ValidationError("Password minimal 6 karakter");
        }
        if (fullName.length === 0) {
            throw new AppError_1.ValidationError("Nama lengkap tidak boleh kosong");
        }
        if (this.userRepo.findByUsername(username)) {
            throw new AppError_1.ValidationError(`Username '${username}' sudah dipakai`);
        }
        return this.userRepo.create(username, this.hashPassword(password), fullName, role);
    }
    updateUser(id, data) {
        const fields = {};
        if (data.fullName !== undefined) {
            const fullName = String(data.fullName).trim();
            if (fullName.length === 0) {
                throw new AppError_1.ValidationError("Nama lengkap tidak boleh kosong");
            }
            fields.fullName = fullName;
        }
        if (data.role !== undefined && String(data.role).trim() !== "") {
            fields.role = this.validateRole(String(data.role));
        }
        if (data.password !== undefined && String(data.password) !== "") {
            if (String(data.password).length < 6) {
                throw new AppError_1.ValidationError("Password minimal 6 karakter");
            }
            fields.passwordHash = this.hashPassword(String(data.password));
        }
        return this.userRepo.update(id, fields);
    }
    deleteUser(id) {
        this.userRepo.deactivate(id);
    }
}
exports.UserService = UserService;
//# sourceMappingURL=UserService.js.map