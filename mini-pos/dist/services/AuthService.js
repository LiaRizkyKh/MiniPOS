"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const node_crypto_1 = require("node:crypto");
const connection_1 = require("../database/connection");
const AppError_1 = require("../errors/AppError");
const Admin_1 = require("../models/Admin");
const Cashier_1 = require("../models/Cashier");
const User_1 = require("../models/User");
class AuthService {
    db;
    currentUser = null;
    constructor() {
        this.db = connection_1.DatabaseConnection.getInstance();
    }
    hashPassword(plain) {
        return (0, node_crypto_1.createHash)("sha256").update(plain).digest("hex");
    }
    login(username, password) {
        const normalizedUsername = username.trim().toLowerCase();
        if (!normalizedUsername || !password) {
            throw new AppError_1.ValidationError("Username dan password harus diisi");
        }
        const row = this.db.prepare("SELECT * FROM users WHERE username = ? AND is_active = 1").get(normalizedUsername);
        if (!row) {
            throw new AppError_1.ValidationError("Username atau password salah");
        }
        if (row.password !== this.hashPassword(password)) {
            throw new AppError_1.ValidationError("Username atau password salah");
        }
        let user;
        if (row.role === "ADMIN") {
            user = new Admin_1.Admin(row.id, row.username, row.password, row.full_name);
        }
        else if (row.role === "CASHIER") {
            user = new Cashier_1.Cashier(row.id, row.username, row.password, row.full_name);
        }
        else {
            user = new User_1.User(row.id, row.username, row.password, row.full_name);
        }
        this.currentUser = user;
        return user;
    }
    logout() {
        this.currentUser = null;
    }
    getCurrentUser() {
        return this.currentUser;
    }
    isLoggedIn() {
        return this.currentUser !== null;
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=AuthService.js.map