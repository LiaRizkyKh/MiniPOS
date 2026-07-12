import {
    ApiResponse,
    ProductDTO,
    CategoryDTO,
    TransactionDTO,
    ReportSummaryDTO,
    UserDTO,
    SupplierDTO,
    PurchaseDTO,
    StockMovementDTO,
    StockValuationDTO,
} from "../types/dto";

/**
 * BrowserAPI — satu-satunya pintu Frontend ke Backend.
 *
 * Frontend TIDAK menyentuh database; semua data lewat HTTP fetch
 * ke Express server. Path relatif ("/api/...") dipakai supaya kode
 * yang sama jalan di Electron (loadURL) maupun browser biasa.
 */
export class BrowserAPI {
    private async fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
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
            return (await response.json()) as ApiResponse<T>;
        } catch (error) {
            console.error(`Gagal menghubungkan ke server ${endpoint}:`, error);
            return { success: false, error: "Komputer Putus Koneksi Server." };
        }
    }

    // ==================== PRODUCTS ====================

    productGetAll(search = "", categoryId = 0): Promise<ApiResponse<ProductDTO[]>> {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (categoryId > 0) params.set("categoryId", String(categoryId));
        const query = params.toString();
        return this.fetchApi(`/products${query ? `?${query}` : ""}`);
    }

    productCreate(data: Record<string, unknown>): Promise<ApiResponse<ProductDTO>> {
        return this.fetchApi("/products", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    productUpdate(id: number, data: Record<string, unknown>): Promise<ApiResponse<ProductDTO>> {
        return this.fetchApi(`/products/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }

    productDelete(id: number): Promise<ApiResponse<void>> {
        return this.fetchApi(`/products/${id}`, { method: "DELETE" });
    }

    // ==================== CATEGORIES ====================

    categoryGetAll(): Promise<ApiResponse<CategoryDTO[]>> {
        return this.fetchApi("/categories");
    }

    categoryCreate(data: Record<string, unknown>): Promise<ApiResponse<CategoryDTO>> {
        return this.fetchApi("/categories", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    categoryUpdate(id: number, data: Record<string, unknown>): Promise<ApiResponse<CategoryDTO>> {
        return this.fetchApi(`/categories/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }

    categoryDelete(id: number): Promise<ApiResponse<void>> {
        return this.fetchApi(`/categories/${id}`, { method: "DELETE" });
    }

    // ==================== TRANSACTIONS ====================

    transactionProcess(data: {
        userId: number;
        items: { productId: number; quantity: number }[];
        paymentMethod: string;
        cashReceived?: number;
        bankName?: string;
    }): Promise<ApiResponse<TransactionDTO>> {
        return this.fetchApi("/transactions/process", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    transactionGetAll(): Promise<ApiResponse<TransactionDTO[]>> {
        return this.fetchApi("/transactions");
    }

    transactionGetByDateRange(start: string, end: string): Promise<ApiResponse<TransactionDTO[]>> {
        const params = new URLSearchParams({ start, end });
        return this.fetchApi(`/transactions/range?${params.toString()}`);
    }

    // ==================== AUTH ====================

    authLogin(username: string, password: string): Promise<ApiResponse<UserDTO>> {
        return this.fetchApi("/auth/login", {
            method: "POST",
            body: JSON.stringify({ username, password }),
        });
    }

    // ==================== USERS (admin only) ====================

    userGetAll(): Promise<ApiResponse<UserDTO[]>> {
        return this.fetchApi("/users");
    }

    userCreate(data: Record<string, unknown>): Promise<ApiResponse<UserDTO>> {
        return this.fetchApi("/users", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    userUpdate(id: number, data: Record<string, unknown>): Promise<ApiResponse<UserDTO>> {
        return this.fetchApi(`/users/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }

    userDelete(id: number): Promise<ApiResponse<void>> {
        return this.fetchApi(`/users/${id}`, { method: "DELETE" });
    }

    // ==================== REPORTS ====================

    reportSummary(): Promise<ApiResponse<ReportSummaryDTO>> {
        return this.fetchApi("/reports/summary");
    }

    // ==================== TOPIK B: SUPPLIERS ====================

    supplierGetAll(): Promise<ApiResponse<SupplierDTO[]>> {
        return this.fetchApi("/suppliers");
    }

    supplierCreate(data: Record<string, unknown>): Promise<ApiResponse<SupplierDTO>> {
        return this.fetchApi("/suppliers", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    supplierUpdate(id: number, data: Record<string, unknown>): Promise<ApiResponse<SupplierDTO>> {
        return this.fetchApi(`/suppliers/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }

    supplierDelete(id: number): Promise<ApiResponse<void>> {
        return this.fetchApi(`/suppliers/${id}`, { method: "DELETE" });
    }

    // ==================== TOPIK B: INVENTORY ====================

    purchaseGetAll(): Promise<ApiResponse<PurchaseDTO[]>> {
        return this.fetchApi("/purchases");
    }

    purchaseCreate(data: {
        userId: number;
        supplierId: number;
        items: { productId: number; quantity: number; unitCost: number }[];
        note?: string;
    }): Promise<ApiResponse<PurchaseDTO>> {
        return this.fetchApi("/purchases", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    stockMovementGetAll(filter: {
        productId?: number;
        type?: string;
        limit?: number;
    } = {}): Promise<ApiResponse<StockMovementDTO[]>> {
        const params = new URLSearchParams();
        if (filter.productId && filter.productId > 0) params.set("productId", String(filter.productId));
        if (filter.type) params.set("type", filter.type);
        if (filter.limit && filter.limit > 0) params.set("limit", String(filter.limit));
        const query = params.toString();
        return this.fetchApi(`/stock-movements${query ? `?${query}` : ""}`);
    }

    inventoryAdjust(data: {
        userId: number;
        productId: number;
        newStock: number;
        note: string;
    }): Promise<ApiResponse<StockMovementDTO>> {
        return this.fetchApi("/inventory/adjust", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    inventoryLowStock(): Promise<ApiResponse<ProductDTO[]>> {
        return this.fetchApi("/inventory/low-stock");
    }

    inventoryValuation(): Promise<ApiResponse<StockValuationDTO>> {
        return this.fetchApi("/inventory/valuation");
    }
}
