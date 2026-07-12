"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const UserView_1 = require("../views/UserView");
/**
 * UserController — mengelola halaman manajemen pengguna (admin only).
 */
class UserController {
    api;
    view;
    constructor(api) {
        this.api = api;
        this.view = new UserView_1.UserView((id, data) => void this.handleSave(id, data), (id) => void this.handleDelete(id));
        void this.loadUsers();
    }
    async loadUsers() {
        const result = await this.api.userGetAll();
        if (result.success && result.data) {
            this.view.renderUsers(result.data);
        }
        else {
            this.view.showError(result.error ?? "Gagal memuat daftar pengguna.");
        }
    }
    async handleSave(id, data) {
        const result = id === null
            ? await this.api.userCreate(data)
            : await this.api.userUpdate(id, data);
        if (result.success) {
            this.view.showSuccess(id === null ? "Pengguna berhasil ditambahkan." : "Pengguna berhasil diubah.");
            this.view.resetForm();
            await this.loadUsers();
        }
        else {
            this.view.showError(result.error ?? "Gagal menyimpan pengguna.");
        }
    }
    async handleDelete(id) {
        const result = await this.api.userDelete(id);
        if (result.success) {
            this.view.showSuccess("Pengguna dinonaktifkan.");
            await this.loadUsers();
        }
        else {
            this.view.showError(result.error ?? "Gagal menonaktifkan pengguna.");
        }
    }
}
exports.UserController = UserController;
//# sourceMappingURL=UserController.js.map