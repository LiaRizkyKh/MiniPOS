"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowserAPI = void 0;
/**
 * BrowserAPI — satu-satunya pintu Frontend ke Backend.
 *
 * Frontend TIDAK menyentuh database; semua data lewat HTTP fetch
 * ke Express server. Path relatif ("/api/...") dipakai supaya kode
 * yang sama jalan di Electron (loadURL) maupun browser biasa.
 */
class BrowserAPI {
    async fetchApi(endpoint, options = {}) {
        try {
            // BUG sebelumnya: endpoint tidak pernah ditambahkan ke URL!
            const response = await fetch(`/api${endpoint}`, {
                ...options,
                headers: {
                    "Content-Type": "application/json",
                    ...options.headers,
                },
            });
            // Backend selalu menjawab JSON { success, data?, error? } —
            // termasuk saat status 400/404/500 (pesan validasi untuk alert box).
            return (await response.json());
        }
        catch (error) {
            console.error(`Gagal menghubungkan ke server ${endpoint}:`, error);
            return { success: false, error: "Komputer Putus Koneksi Server." };
        }
    }
    // ==================== PRODUCTS ====================
    productGetAll(search = "", categoryId = 0) {
        const params = new URLSearchParams();
        if (search)
            params.set("search", search);
        if (categoryId > 0)
            params.set("categoryId", String(categoryId));
        const query = params.toString();
        return this.fetchApi(`/products${query ? `?${query}` : ""}`);
    }
    productCreate(data) {
        return this.fetchApi("/products", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    productUpdate(id, data) {
        return this.fetchApi(`/products/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }
    productDelete(id) {
        return this.fetchApi(`/products/${id}`, { method: "DELETE" });
    }
    // ==================== CATEGORIES ====================
    categoryGetAll() {
        return this.fetchApi("/categories");
    }
    categoryCreate(data) {
        return this.fetchApi("/categories", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    categoryUpdate(id, data) {
        return this.fetchApi(`/categories/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }
    categoryDelete(id) {
        return this.fetchApi(`/categories/${id}`, { method: "DELETE" });
    }
    // ==================== TRANSACTIONS ====================
    transactionProcess(data) {
        return this.fetchApi("/transactions/process", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    transactionGetAll() {
        return this.fetchApi("/transactions");
    }
    transactionGetByDateRange(start, end) {
        const params = new URLSearchParams({ start, end });
        return this.fetchApi(`/transactions/range?${params.toString()}`);
    }
    // ==================== AUTH ====================
    authLogin(username, password) {
        return this.fetchApi("/auth/login", {
            method: "POST",
            body: JSON.stringify({ username, password }),
        });
    }
    // ==================== USERS (admin only) ====================
    userGetAll() {
        return this.fetchApi("/users");
    }
    userCreate(data) {
        return this.fetchApi("/users", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    userUpdate(id, data) {
        return this.fetchApi(`/users/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }
    userDelete(id) {
        return this.fetchApi(`/users/${id}`, { method: "DELETE" });
    }
    // ==================== REPORTS ====================
    reportSummary() {
        return this.fetchApi("/reports/summary");
    }
    // ==================== TOPIK B: SUPPLIERS ====================
    supplierGetAll() {
        return this.fetchApi("/suppliers");
    }
    supplierCreate(data) {
        return this.fetchApi("/suppliers", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    supplierUpdate(id, data) {
        return this.fetchApi(`/suppliers/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }
    supplierDelete(id) {
        return this.fetchApi(`/suppliers/${id}`, { method: "DELETE" });
    }
    // ==================== TOPIK B: INVENTORY ====================
    purchaseGetAll() {
        return this.fetchApi("/purchases");
    }
    purchaseCreate(data) {
        return this.fetchApi("/purchases", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    stockMovementGetAll(filter = {}) {
        const params = new URLSearchParams();
        if (filter.productId && filter.productId > 0)
            params.set("productId", String(filter.productId));
        if (filter.type)
            params.set("type", filter.type);
        if (filter.limit && filter.limit > 0)
            params.set("limit", String(filter.limit));
        const query = params.toString();
        return this.fetchApi(`/stock-movements${query ? `?${query}` : ""}`);
    }
    inventoryAdjust(data) {
        return this.fetchApi("/inventory/adjust", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    inventoryLowStock() {
        return this.fetchApi("/inventory/low-stock");
    }
    inventoryValuation() {
        return this.fetchApi("/inventory/valuation");
    }
}
exports.BrowserAPI = BrowserAPI;
//# sourceMappingURL=BrowserAPI.js.map