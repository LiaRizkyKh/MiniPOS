import { User } from "./User";
export declare class Admin extends User {
    constructor(id: number, username: string, password: string, fullName: string);
    /**
     * Admin selalu return "ADMIN"
     */
    getRole(): string;
    /**
     * Admin punya akses ke SEMUA fitur
     */
    hasAccess(feature: string): boolean;
}
//# sourceMappingURL=Admin.d.ts.map