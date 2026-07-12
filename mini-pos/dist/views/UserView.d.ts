import { UserDTO } from "../types/dto";
/**
 * UserView — DOM manipulation halaman manajemen pengguna (admin only).
 * Pattern sama dengan view lain: terima callback dari Controller,
 * tanpa business logic.
 */
export declare class UserView {
    private form;
    private idInput;
    private usernameInput;
    private fullNameInput;
    private roleSelect;
    private passwordInput;
    private passwordHint;
    private formTitle;
    private tableBody;
    private messageDiv;
    private onSave;
    private onDelete;
    constructor(onSave: (id: number | null, data: Record<string, unknown>) => void, onDelete: (id: number) => void);
    renderUsers(users: UserDTO[]): void;
    fillForm(user: UserDTO): void;
    resetForm(): void;
    showSuccess(message: string): void;
    showError(message: string): void;
    private showMessage;
    private escapeHtml;
}
//# sourceMappingURL=UserView.d.ts.map