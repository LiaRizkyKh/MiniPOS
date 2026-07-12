import { User } from "../models/User";
export declare class AuthService {
    private db;
    private currentUser;
    constructor();
    hashPassword(plain: string): string;
    login(username: string, password: string): User;
    logout(): void;
    getCurrentUser(): User | null;
    isLoggedIn(): boolean;
}
//# sourceMappingURL=AuthService.d.ts.map