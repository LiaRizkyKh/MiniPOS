import { User } from "../models/User";
import { BaseRepository } from "./BaseRepository";

export class UserRepository extends BaseRepository<User> {
    search(keyword: string): User[] {
        const lower = keyword.toLowerCase();
        return this.items.filter(u =>
            u.username.toLowerCase().includes(lower) ||
            u.fullName.toLowerCase().includes(lower)
        );
    }

    findByUsername(username: string): User | undefined {
        return this.items.find(u => u.username === username.toLowerCase());
    }

    findByRole(role: string): User[] {
        return this.items.filter(u => u.getRole() === role);
    }
}
