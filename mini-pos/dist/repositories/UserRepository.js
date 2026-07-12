"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRepository = void 0;
const BaseRepository_1 = require("./BaseRepository");
class UserRepository extends BaseRepository_1.BaseRepository {
    search(keyword) {
        const lower = keyword.toLowerCase();
        return this.items.filter(u => u.username.toLowerCase().includes(lower) ||
            u.fullName.toLowerCase().includes(lower));
    }
    findByUsername(username) {
        return this.items.find(u => u.username === username.toLowerCase());
    }
    findByRole(role) {
        return this.items.filter(u => u.getRole() === role);
    }
}
exports.UserRepository = UserRepository;
//# sourceMappingURL=UserRepository.js.map