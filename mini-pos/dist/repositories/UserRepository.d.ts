import { User } from "../models/User";
import { BaseRepository } from "./BaseRepository";
export declare class UserRepository extends BaseRepository<User> {
    search(keyword: string): User[];
    findByUsername(username: string): User | undefined;
    findByRole(role: string): User[];
}
//# sourceMappingURL=UserRepository.d.ts.map