"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const BrowserAPI_1 = require("./utils/BrowserAPI");
const ProductController_1 = require("./controllers/ProductController");
const DashboardController_1 = require("./controllers/DashboardController");
const CategoryController_1 = require("./controllers/CategoryController");
const TransactionController_1 = require("./controllers/TransactionController");
const ReportController_1 = require("./controllers/ReportController");
const UserController_1 = require("./controllers/UserController");
const SupplierController_1 = require("./controllers/SupplierController");
const InventoryController_1 = require("./controllers/InventoryController");
const session_1 = require("./utils/session");
/**
 * App — mengatur navigasi sidebar, pemuatan halaman ke #main-content,
 * dark mode toggle, dan inisialisasi Controller per halaman.
 *
 * Frontend murni browser: halaman di-fetch via HTTP dari Express server,
 * data via /api/... — TIDAK ada akses Node.js/database di sini.
 * Kode yang sama jalan di Electron (loadURL) maupun Chrome/Safari.
 */
class App {
    mainContent;
    navLinks;
    api = new BrowserAPI_1.BrowserAPI();
    static THEME_KEY = "mini-pos-theme";
    constructor() {
        this.mainContent = document.querySelector("#main-content");
        this.navLinks = document.querySelectorAll("[data-page]");
        this.bindNavigation();
        this.bindThemeToggle();
        this.restoreTheme();
        this.bindLogout();
        // Login gate: tanpa sesi login, tampilkan halaman login dulu
        if ((0, session_1.getCurrentUser)()) {
            this.showApp();
            this.loadPage("dashboard");
        }
        else {
            this.showLogin();
        }
    }
    // ==================== AUTH ====================
    /** Sembunyikan sidebar & tampilkan halaman login (layout 1 kolom, card di tengah). */
    showLogin() {
        document.querySelector(".sidebar").style.display = "none";
        document.querySelector(".app-layout").classList.add("login-mode");
        void this.loadPage("login");
    }
    /** Tampilkan aplikasi setelah login (sidebar + info user + menu admin). */
    showApp() {
        const user = (0, session_1.getCurrentUser)();
        if (!user)
            return;
        document.querySelector(".sidebar").style.display = "";
        document.querySelector(".app-layout").classList.remove("login-mode");
        const userInfo = document.querySelector("#user-info");
        if (userInfo) {
            userInfo.textContent = `${user.role === "ADMIN" ? "Admin" : "Kasir"}: ${user.fullName}`;
        }
        // Menu "Pengguna" hanya untuk ADMIN
        const navUsers = document.querySelector("#nav-users");
        if (navUsers) {
            navUsers.style.display = user.role === "ADMIN" ? "" : "none";
        }
    }
    initLoginPage() {
        const form = document.querySelector("#login-form");
        if (!form)
            return;
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const username = document.querySelector("#login-username").value;
            const password = document.querySelector("#login-password").value;
            const messageEl = document.querySelector("#login-message");
            const result = await this.api.authLogin(username, password);
            if (result.success && result.data) {
                (0, session_1.setCurrentUser)(result.data);
                this.showApp();
                void this.loadPage("dashboard");
            }
            else {
                messageEl.textContent = result.error ?? "Login gagal.";
                messageEl.style.display = "block";
            }
        });
    }
    bindLogout() {
        document.querySelector("#btn-logout")?.addEventListener("click", (e) => {
            e.preventDefault();
            (0, session_1.clearCurrentUser)();
            this.showLogin();
        });
    }
    // ==================== NAVIGATION ====================
    bindNavigation() {
        this.navLinks.forEach(link => {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                const target = e.currentTarget;
                const page = target.dataset.page;
                if (!page)
                    return;
                this.navLinks.forEach(l => l.classList.remove("active"));
                target.classList.add("active");
                this.loadPage(page);
            });
        });
    }
    async loadPage(page) {
        let html;
        try {
            const response = await fetch(`/pages/${page}.html`);
            if (!response.ok)
                throw new Error(`HTTP ${response.status}`);
            html = await response.text();
        }
        catch {
            html = `
                <section class="placeholder-panel">
                    <hgroup>
                        <h2>Segera Hadir</h2>
                        <p>Halaman "${page}" belum tersedia — akan dibuat di praktikum berikutnya.</p>
                    </hgroup>
                </section>
            `;
        }
        this.mainContent.innerHTML = html;
        this.playEnterAnimation();
        this.initPage(page);
    }
    /** Animasi fade-in setiap kali halaman berganti. */
    playEnterAnimation() {
        this.mainContent.classList.remove("page-enter");
        // Paksa reflow agar animasi bisa dijalankan ulang
        void this.mainContent.offsetWidth;
        this.mainContent.classList.add("page-enter");
    }
    initPage(page) {
        switch (page) {
            case "dashboard":
                new DashboardController_1.DashboardController(this.api);
                break;
            case "products":
                new ProductController_1.ProductController(this.api);
                break;
            case "categories":
                new CategoryController_1.CategoryController(this.api);
                break;
            case "transactions":
                new TransactionController_1.TransactionController(this.api);
                break;
            case "suppliers":
                new SupplierController_1.SupplierController(this.api);
                break;
            case "inventory":
                new InventoryController_1.InventoryController(this.api);
                break;
            case "reports":
                new ReportController_1.ReportController(this.api);
                break;
            case "users":
                // Halaman admin-only; user non-admin tidak punya link menu-nya
                if ((0, session_1.getCurrentUser)()?.role === "ADMIN") {
                    new UserController_1.UserController(this.api);
                }
                break;
            case "login":
                this.initLoginPage();
                break;
        }
    }
    // ==================== DARK MODE ====================
    bindThemeToggle() {
        const btnTheme = document.querySelector("#btn-theme");
        if (!btnTheme)
            return;
        btnTheme.addEventListener("click", (e) => {
            e.preventDefault();
            const html = document.documentElement;
            const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
            html.setAttribute("data-theme", next);
            localStorage.setItem(App.THEME_KEY, next);
            this.updateThemeLabel();
        });
    }
    restoreTheme() {
        const saved = localStorage.getItem(App.THEME_KEY);
        if (saved === "dark" || saved === "light") {
            document.documentElement.setAttribute("data-theme", saved);
        }
        this.updateThemeLabel();
    }
    updateThemeLabel() {
        const btnTheme = document.querySelector("#btn-theme");
        if (!btnTheme)
            return;
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        btnTheme.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
    }
}
// ==================== BOOTSTRAP ====================
new App();
//# sourceMappingURL=renderer.js.map