"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setCurrentUser = setCurrentUser;
exports.getCurrentUser = getCurrentUser;
exports.clearCurrentUser = clearCurrentUser;
/**
 * Session — simpan user yang sedang login di localStorage.
 * Frontend-only session sederhana (tanpa token) untuk kebutuhan capstone.
 */
const SESSION_KEY = "mini-pos-user";
function setCurrentUser(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}
function getCurrentUser() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw)
        return null;
    try {
        return JSON.parse(raw);
    }
    catch {
        return null;
    }
}
function clearCurrentUser() {
    localStorage.removeItem(SESSION_KEY);
}
//# sourceMappingURL=session.js.map