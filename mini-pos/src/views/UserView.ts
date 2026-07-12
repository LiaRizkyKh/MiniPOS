import { UserDTO } from "../types/dto";

/**
 * UserView — DOM manipulation halaman manajemen pengguna (admin only).
 * Pattern sama dengan view lain: terima callback dari Controller,
 * tanpa business logic.
 */
export class UserView {
    private form: HTMLFormElement;
    private idInput: HTMLInputElement;
    private usernameInput: HTMLInputElement;
    private fullNameInput: HTMLInputElement;
    private roleSelect: HTMLSelectElement;
    private passwordInput: HTMLInputElement;
    private passwordHint: HTMLElement;
    private formTitle: HTMLElement;
    private tableBody: HTMLTableSectionElement;
    private messageDiv: HTMLElement;

    private onSave: (id: number | null, data: Record<string, unknown>) => void;
    private onDelete: (id: number) => void;

    constructor(
        onSave: (id: number | null, data: Record<string, unknown>) => void,
        onDelete: (id: number) => void
    ) {
        this.onSave = onSave;
        this.onDelete = onDelete;

        this.form = document.querySelector("#user-form")!;
        this.idInput = document.querySelector("#user-id")!;
        this.usernameInput = document.querySelector("#user-username")!;
        this.fullNameInput = document.querySelector("#user-fullname")!;
        this.roleSelect = document.querySelector("#user-role")!;
        this.passwordInput = document.querySelector("#user-password")!;
        this.passwordHint = document.querySelector("#user-password-hint")!;
        this.formTitle = document.querySelector("#user-form-title")!;
        this.tableBody = document.querySelector("#user-table-body")!;
        this.messageDiv = document.querySelector("#user-message")!;

        this.form.addEventListener("submit", (e) => {
            e.preventDefault();
            const id = this.idInput.value === "" ? null : Number(this.idInput.value);
            this.onSave(id, {
                username: this.usernameInput.value,
                fullName: this.fullNameInput.value,
                role: this.roleSelect.value,
                password: this.passwordInput.value,
            });
        });

        document.querySelector("#btn-user-cancel")!.addEventListener("click", () => {
            this.resetForm();
        });
    }

    renderUsers(users: UserDTO[]): void {
        if (users.length === 0) {
            this.tableBody.innerHTML = `
                <tr><td colspan="5" style="text-align: center;">Belum ada pengguna</td></tr>
            `;
            return;
        }

        this.tableBody.innerHTML = users.map(u => `
            <tr>
                <td><code>${this.escapeHtml(u.username)}</code></td>
                <td>${this.escapeHtml(u.fullName)}</td>
                <td>${this.escapeHtml(u.role)}</td>
                <td>${u.isActive ? "<mark>Aktif</mark>" : "Nonaktif"}</td>
                <td>
                    <button class="btn-user-edit outline" data-id="${u.id}">Edit</button>
                    ${u.isActive ? `
                        <button class="btn-user-delete outline secondary" data-id="${u.id}">
                            Nonaktifkan
                        </button>` : ""}
                </td>
            </tr>
        `).join("");

        this.tableBody.querySelectorAll(".btn-user-edit").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number((e.currentTarget as HTMLElement).dataset.id);
                const user = users.find(u => u.id === id);
                if (user) this.fillForm(user);
            });
        });

        this.tableBody.querySelectorAll(".btn-user-delete").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number((e.currentTarget as HTMLElement).dataset.id);
                if (confirm("Nonaktifkan user ini? User tidak bisa login lagi.")) {
                    this.onDelete(id);
                }
            });
        });
    }

    fillForm(user: UserDTO): void {
        this.idInput.value = String(user.id);
        this.usernameInput.value = user.username;
        this.usernameInput.disabled = true; // username tidak bisa diganti
        this.fullNameInput.value = user.fullName;
        this.roleSelect.value = user.role;
        this.passwordInput.value = "";
        this.passwordHint.style.display = "block";
        this.formTitle.textContent = `Edit Pengguna: ${user.username}`;
    }

    resetForm(): void {
        this.form.reset();
        this.idInput.value = "";
        this.usernameInput.disabled = false;
        this.passwordHint.style.display = "none";
        this.formTitle.textContent = "Tambah Pengguna";
    }

    showSuccess(message: string): void {
        this.showMessage(message, "");
    }

    showError(message: string): void {
        this.showMessage(message, "var(--pico-color-red-500, red)");
    }

    private showMessage(message: string, color: string): void {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.style.color = color;
        setTimeout(() => {
            this.messageDiv.style.display = "none";
        }, 4_000);
    }

    private escapeHtml(text: string): string {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }
}
