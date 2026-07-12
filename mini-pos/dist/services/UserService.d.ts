import { User } from "../models/User";
import { UserDbRepository } from "../repositories/UserDbRepository";
/**
 * UserService — business logic manajemen user (fitur admin).
 * Validasi input di sini; persistence di UserDbRepository.
 */
export declare class UserService {
    private userRepo;
    private static readonly VALID_ROLES;
    constructor(userRepo: UserDbRepository);
    private hashPassword;
    private validateRole;
    getAllUsers(): User[];
    createUser(data: {
        username?: string;
        password?: string;
        fullName?: string;
        role?: string;
    }): User;
    updateUser(id: number, data: {
        fullName?: string;
        role?: string;
        password?: string;
    }): User;
    deleteUser(id: number): void;
}
//# sourceMappingURL=UserService.d.ts.map