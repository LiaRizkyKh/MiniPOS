import { ApiResponse, ProductDTO, CategoryDTO, TransactionDTO, ReportSummaryDTO, UserDTO, SupplierDTO, PurchaseDTO, StockMovementDTO, StockValuationDTO } from "../types/dto";
/**
 * BrowserAPI — satu-satunya pintu Frontend ke Backend.
 *
 * Frontend TIDAK menyentuh database; semua data lewat HTTP fetch
 * ke Express server. Path relatif ("/api/...") dipakai supaya kode
 * yang sama jalan di Electron (loadURL) maupun browser biasa.
 */
export declare class BrowserAPI {
    private fetchApi;
    productGetAll(search?: string, categoryId?: number): Promise<ApiResponse<ProductDTO[]>>;
    productCreate(data: Record<string, unknown>): Promise<ApiResponse<ProductDTO>>;
    productUpdate(id: number, data: Record<string, unknown>): Promise<ApiResponse<ProductDTO>>;
    productDelete(id: number): Promise<ApiResponse<void>>;
    categoryGetAll(): Promise<ApiResponse<CategoryDTO[]>>;
    categoryCreate(data: Record<string, unknown>): Promise<ApiResponse<CategoryDTO>>;
    categoryUpdate(id: number, data: Record<string, unknown>): Promise<ApiResponse<CategoryDTO>>;
    categoryDelete(id: number): Promise<ApiResponse<void>>;
    transactionProcess(data: {
        userId: number;
        items: {
            productId: number;
            quantity: number;
        }[];
        paymentMethod: string;
        cashReceived?: number;
        bankName?: string;
    }): Promise<ApiResponse<TransactionDTO>>;
    transactionGetAll(): Promise<ApiResponse<TransactionDTO[]>>;
    transactionGetByDateRange(start: string, end: string): Promise<ApiResponse<TransactionDTO[]>>;
    authLogin(username: string, password: string): Promise<ApiResponse<UserDTO>>;
    userGetAll(): Promise<ApiResponse<UserDTO[]>>;
    userCreate(data: Record<string, unknown>): Promise<ApiResponse<UserDTO>>;
    userUpdate(id: number, data: Record<string, unknown>): Promise<ApiResponse<UserDTO>>;
    userDelete(id: number): Promise<ApiResponse<void>>;
    reportSummary(): Promise<ApiResponse<ReportSummaryDTO>>;
    supplierGetAll(): Promise<ApiResponse<SupplierDTO[]>>;
    supplierCreate(data: Record<string, unknown>): Promise<ApiResponse<SupplierDTO>>;
    supplierUpdate(id: number, data: Record<string, unknown>): Promise<ApiResponse<SupplierDTO>>;
    supplierDelete(id: number): Promise<ApiResponse<void>>;
    purchaseGetAll(): Promise<ApiResponse<PurchaseDTO[]>>;
    purchaseCreate(data: {
        userId: number;
        supplierId: number;
        items: {
            productId: number;
            quantity: number;
            unitCost: number;
        }[];
        note?: string;
    }): Promise<ApiResponse<PurchaseDTO>>;
    stockMovementGetAll(filter?: {
        productId?: number;
        type?: string;
        limit?: number;
    }): Promise<ApiResponse<StockMovementDTO[]>>;
    inventoryAdjust(data: {
        userId: number;
        productId: number;
        newStock: number;
        note: string;
    }): Promise<ApiResponse<StockMovementDTO>>;
    inventoryLowStock(): Promise<ApiResponse<ProductDTO[]>>;
    inventoryValuation(): Promise<ApiResponse<StockValuationDTO>>;
}
//# sourceMappingURL=BrowserAPI.d.ts.map