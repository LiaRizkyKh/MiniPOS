import { BrowserAPI } from "./utils/BrowserAPI";
import { ProductController } from "./controllers/ProductController";
import { DashboardController } from "./controllers/DashboardController";
import { CategoryController } from "./controllers/CategoryController";
import { TransactionController } from "./controllers/TransactionController";
import { ReportController } from "./controllers/ReportController";
import { UserController } from "./controllers/UserController";
import { SupplierController } from "./controllers/SupplierController";
import { InventoryController } from "./controllers/InventoryController";
import { getCurrentUser, setCurrentUser, clearCurrentUser } from "./utils/session";

/**
 * App — mengatur navigasi sidebar, pemuatan halaman ke #main-content,
 * dark mode toggle, dan inisialisasi Controller per halaman.
 *
 * Frontend murni browser: halaman di-fetch via HTTP dari Express server,
 * data via /api/... — TIDAK ada akses Node.js/database di sini.
 * Kode yang sama jalan di Electron (loadURL) maupun Chrome/Safari.
 */
class App {
    private mainContent: HTMLElement;
    private navLinks: NodeListOf<HTMLAnchorElement>;
    private api = new BrowserAPI();

    private static readonly THEME_KEY = "mini-pos-theme";

    constructor() {
        this.mainContent = document.querySelector("#main-content")!;
        this.navLinks = document.querySelectorAll("[data-page]");

        this.bindNavigation();
        this.bindThemeToggle();
        this.restoreTheme();
        this.bindLogout();

        // Login gate: tanpa sesi login, tampilkan halaman login dulu
        if (getCurrentUser()) {
            this.showApp();
            this.loadPage("dashboard");
        } else {
            this.showLogin();
        }
    }

    // ==================== AUTH ====================

    /** Sembunyikan sidebar & tampilkan halaman login (layout 1 kolom, card di tengah). */
    private showLogin(): void {
        document.querySelector<HTMLElement>(".sidebar")!.style.display = "none";
        document.querySelector<HTMLElement>(".app-layout")!.classList.add("login-mode");
        void this.loadPage("login");
    }

    /** Tampilkan aplikasi setelah login (sidebar + info user + menu admin). */
    private showApp(): void {
        const user = getCurrentUser();
        if (!user) return;

        document.querySelector<HTMLElement>(".sidebar")!.style.display = "";
        document.querySelector<HTMLElement>(".app-layout")!.classList.remove("login-mode");

        const userInfo = document.querySelector<HTMLElement>("#user-info");
        if (userInfo) {
            userInfo.textContent = `${user.role === "ADMIN" ? "Admin" : "Kasir"}: ${user.fullName}`;
        }

        // Menu "Pengguna" hanya untuk ADMIN
        const navUsers = document.querySelector<HTMLElement>("#nav-users");
        if (navUsers) {
            navUsers.style.display = user.role === "ADMIN" ? "" : "none";
        }
    }

    private initLoginPage(): void {
        const form = document.querySelector<HTMLFormElement>("#login-form");
        if (!form) return;

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const username = (document.querySelector("#login-username") as HTMLInputElement).value;
            const password = (document.querySelector("#login-password") as HTMLInputElement).value;
            const messageEl = document.querySelector("#login-message") as HTMLElement;

            const result = await this.api.authLogin(username, password);
            if (result.success && result.data) {
                setCurrentUser(result.data);
                this.showApp();
                void this.loadPage("dashboard");
            } else {
                messageEl.textContent = result.error ?? "Login gagal.";
                messageEl.style.display = "block";
            }
        });
    }

    private bindLogout(): void {
        document.querySelector("#btn-logout")?.addEventListener("click", (e) => {
            e.preventDefault();
            clearCurrentUser();
            this.showLogin();
        });
    }

    // ==================== NAVIGATION ====================

    private bindNavigation(): void {
        this.navLinks.forEach(link => {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                const target = e.currentTarget as HTMLElement;
                const page = target.dataset.page;
                if (!page) return;

                this.navLinks.forEach(l => l.classList.remove("active"));
                target.classList.add("active");

                this.loadPage(page);
            });
        });
    }

    private async loadPage(page: string): Promise<void> {
        let html: string;

        try {
            const response = await fetch(`/pages/${page}.html`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            html = await response.text();
        } catch {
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
    private playEnterAnimation(): void {
        this.mainContent.classList.remove("page-enter");
        // Paksa reflow agar animasi bisa dijalankan ulang
        void this.mainContent.offsetWidth;
        this.mainContent.classList.add("page-enter");
    }

    private initPage(page: string): void {
        switch (page) {
            case "dashboard":
                new DashboardController(this.api);
                break;
            case "products":
                new ProductController(this.api);
                break;
            case "categories":
                new CategoryController(this.api);
                break;
            case "transactions":
                new TransactionController(this.api);
                break;
            case "suppliers":
                new SupplierController(this.api);
                break;
            case "inventory":
                new InventoryController(this.api);
                break;
            case "reports":
                new ReportController(this.api);
                break;
            case "users":
                // Halaman admin-only; user non-admin tidak punya link menu-nya
                if (getCurrentUser()?.role === "ADMIN") {
                    new UserController(this.api);
                }
                break;
            case "login":
                this.initLoginPage();
                break;
        }
    }

    // ==================== DARK MODE ====================

    private bindThemeToggle(): void {
        const btnTheme = document.querySelector<HTMLElement>("#btn-theme");
        if (!btnTheme) return;

        btnTheme.addEventListener("click", (e) => {
            e.preventDefault();
            const html = document.documentElement;
            const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
            html.setAttribute("data-theme", next);
            localStorage.setItem(App.THEME_KEY, next);
            this.updateThemeLabel();
        });
    }

    private restoreTheme(): void {
        const saved = localStorage.getItem(App.THEME_KEY);
        if (saved === "dark" || saved === "light") {
            document.documentElement.setAttribute("data-theme", saved);
        }
        this.updateThemeLabel();
    }

    private updateThemeLabel(): void {
        const btnTheme = document.querySelector<HTMLElement>("#btn-theme");
        if (!btnTheme) return;
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        btnTheme.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
    }
}

// ==================== BOOTSTRAP ====================
new App();
