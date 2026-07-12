import Database from "better-sqlite3";
import { createHash } from "node:crypto";
import { DatabaseConnection } from "../database/connection";
import { ValidationError } from "../errors/AppError";
import { Admin } from "../models/Admin";
import { Cashier } from "../models/Cashier";
import { User } from "../models/User";

export class AuthService {
    private db: Database.Database;
    private currentUser: User | null = null;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    hashPassword(plain: string): string {
        return createHash("sha256").update(plain).digest("hex");
    }

    login(username: string, password: string): User {
        const normalizedUsername = username.trim().toLowerCase();

        if (!normalizedUsername || !password) {
            throw new ValidationError("Username dan password harus diisi");
        }

        const row = this.db.prepare(
            "SELECT * FROM users WHERE username = ? AND is_active = 1"
        ).get(normalizedUsername) as any | undefined;

        if (!row) {
            throw new ValidationError("Username atau password salah");
        }

        if (row.password !== this.hashPassword(password)) {
            throw new ValidationError("Username atau password salah");
        }

        let user: User;

        if (row.role === "ADMIN") {
            user = new Admin(row.id, row.username, row.password, row.full_name);
        } else if (row.role === "CASHIER") {
            user = new Cashier(row.id, row.username, row.password, row.full_name);
        } else {
            user = new User(row.id, row.username, row.password, row.full_name);
        }

        this.currentUser = user;
        return user;
    }

    logout(): void {
        this.currentUser = null;
    }

    getCurrentUser(): User | null {
        return this.currentUser;
    }

    isLoggedIn(): boolean {
        return this.currentUser !== null;
    }
}
