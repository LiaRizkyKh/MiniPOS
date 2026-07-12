import { User } from "./User";
export declare class Cashier extends User {
    /**
     * Daftar fitur yang boleh diakses Cashier.
     * Static karena berlaku untuk SEMUA instance Cashier.
     */
    private static ALLOWED_FEATURES;
    constructor(id: number, username: string, password: string, fullName: string);
    getRole(): string;
    /**
     * Cashier hanya boleh akses fitur yang ada di ALLOWED_FEATURES.
     */
    hasAccess(feature: string): boolean;
}
//# sourceMappingURL=Cashier.d.ts.map