import { UserDTO } from "../types/dto";

/**
 * Session — simpan user yang sedang login di localStorage.
 * Frontend-only session sederhana (tanpa token) untuk kebutuhan capstone.
 */
const SESSION_KEY = "mini-pos-user";

export function setCurrentUser(user: UserDTO): void {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function getCurrentUser(): UserDTO | null {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
        return JSON.parse(raw) as UserDTO;
    } catch {
        return null;
    }
}

export function clearCurrentUser(): void {
    localStorage.removeItem(SESSION_KEY);
}
