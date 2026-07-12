import { BaseModel } from "./BaseModel";
export declare class User extends BaseModel {
    private _username;
    private _password;
    private _fullName;
    private _isActive;
    private static VALID_ROLES;
    constructor(id: number, username: string, password: string, fullName: string);
    get username(): string;
    get fullName(): string;
    get isActive(): boolean;
    set fullName(value: string);
    /**
     * Verifikasi password - satu-satunya cara mengecek password dari luar.
     */
    verifyPassword(inputPassword: string): boolean;
    /**
     * Ganti password dengan validasi password lama.
     */
    changePassword(oldPassword: string, newPassword: string): void;
    /**
     * Deactive user (soft delete).
     */
    deactive(): void;
    /**
     * Method yang akan di override oleh subclass
     * Base User tidak punya role spesifik
     */
    getRole(): string;
    /**
     * Cek apakah user punya akses ke fitur tertentu.
     * Untuk saat ini, sederhana: Admin bisa semua, Cashier terbatas.
     */
    hasAccess(feature: string): boolean;
    toString(): string;
}
//# sourceMappingURL=User.d.ts.map