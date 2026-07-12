import { User } from "./User";

export class Admin extends User {
    constructor(id: number, username: string, password: string, fullName: string) {
        super(id, username, password, fullName);
    }

    /**
     * Admin selalu return "ADMIN"
     */
    override getRole(): string {
        return "ADMIN";
    }

    /**
     * Admin punya akses ke SEMUA fitur
     */
    override hasAccess(feature: string): boolean {
        return true;
    }
}