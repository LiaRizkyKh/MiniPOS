"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const node_path_1 = require("node:path");
const SERVER_URL = "http://localhost:3000";
const RETRY_INTERVAL_MS = 2_000;
/**
 * Electron sekarang hanya menjadi "wrapper desktop" — seluruh frontend
 * (HTML/CSS/JS) dan data disajikan oleh Express server di localhost:3000.
 * Konsekuensinya:
 *  - nodeIntegration DIMATIKAN (frontend tidak butuh Node.js/SQLite lagi)
 *  - Backend HARUS jalan duluan: npm run dev:server
 *  - Halaman yang sama bisa dibuka di Chrome/Safari (pengujian hibrida)
 */
function createWindow() {
    const win = new electron_1.BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1100,
        minHeight: 700,
        backgroundColor: "#f8fafc",
        webPreferences: {
            preload: (0, node_path_1.join)(__dirname, "preload.js"),
            nodeIntegration: false,
            contextIsolation: true,
        },
    });
    win.loadURL(SERVER_URL);
    // Kalau server belum nyala: tampilkan pesan + auto-retry tiap 2 detik
    win.webContents.on("did-fail-load", (_event, _code, description) => {
        const message = `
            <body style="font-family: sans-serif; background:#0f172a; color:#e2e8f0;
                         display:flex; align-items:center; justify-content:center; height:100vh;">
                <div style="text-align:center; max-width: 560px;">
                    <h2>⚠️ Backend belum jalan</h2>
                    <p>Tidak bisa terhubung ke <code>${SERVER_URL}</code> (${description}).</p>
                    <p>Jalankan dulu di terminal lain:</p>
                    <pre style="background:#1e293b; padding:1rem; border-radius:8px;">npm run dev:server</pre>
                    <p>Mencoba ulang otomatis setiap ${RETRY_INTERVAL_MS / 1000} detik...</p>
                </div>
            </body>`;
        win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(message)}`);
        setTimeout(() => {
            if (!win.isDestroyed()) {
                win.loadURL(SERVER_URL);
            }
        }, RETRY_INTERVAL_MS);
    });
    return win;
}
electron_1.app.whenReady().then(() => {
    createWindow();
    electron_1.app.on("activate", () => {
        if (electron_1.BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
electron_1.app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        electron_1.app.quit();
    }
});
//# sourceMappingURL=main.js.map