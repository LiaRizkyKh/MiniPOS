import { UserView } from "../views/UserView";
import { BrowserAPI } from "../utils/BrowserAPI";

/**
 * UserController — mengelola halaman manajemen pengguna (admin only).
 */
export class UserController {
    private view: UserView;

    constructor(private api: BrowserAPI) {
        this.view = new UserView(
            (id, data) => void this.handleSave(id, data),
            (id) => void this.handleDelete(id)
        );

        void this.loadUsers();
    }

    private async loadUsers(): Promise<void> {
        const result = await this.api.userGetAll();
        if (result.success && result.data) {
            this.view.renderUsers(result.data);
        } else {
            this.view.showError(result.error ?? "Gagal memuat daftar pengguna.");
        }
    }

    private async handleSave(id: number | null, data: Record<string, unknown>): Promise<void> {
        const result = id === null
            ? await this.api.userCreate(data)
            : await this.api.userUpdate(id, data);

        if (result.success) {
            this.view.showSuccess(id === null ? "Pengguna berhasil ditambahkan." : "Pengguna berhasil diubah.");
            this.view.resetForm();
            await this.loadUsers();
        } else {
            this.view.showError(result.error ?? "Gagal menyimpan pengguna.");
        }
    }

    private async handleDelete(id: number): Promise<void> {
        const result = await this.api.userDelete(id);
        if (result.success) {
            this.view.showSuccess("Pengguna dinonaktifkan.");
            await this.loadUsers();
        } else {
            this.view.showError(result.error ?? "Gagal menonaktifkan pengguna.");
        }
    }
}
