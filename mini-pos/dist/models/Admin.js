"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Admin = void 0;
const User_1 = require("./User");
class Admin extends User_1.User {
    constructor(id, username, password, fullName) {
        super(id, username, password, fullName);
    }
    /**
     * Admin selalu return "ADMIN"
     */
    getRole() {
        return "ADMIN";
    }
    /**
     * Admin punya akses ke SEMUA fitur
     */
    hasAccess(feature) {
        return true;
    }
}
exports.Admin = Admin;
//# sourceMappingURL=Admin.js.map