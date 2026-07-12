/**
 * DTO (Data Transfer Object) — bentuk data yang dikirim lewat HTTP API.
 *
 * Backend men-serialize class Model (Product, Category, Transaction)
 * menjadi plain object ini; Frontend HANYA mengenal DTO, tidak pernah
 * menyentuh class Model apalagi database. (Separation of Concerns)
 */

export interface ProductDTO {
    id: number;
    sku: string;
    name: string;
    categoryId: number;
    categoryName?: string;
    price: number;
    stock: number;
    minStock: number;
    description: string;
    isLowStock: boolean;
}

export interface CategoryDTO {
    id: number;
    name: string;
    description: string;
    productCount: number;
}

export interface TransactionItemDTO {
    productId: number;
    productName: string;
    price: number;
    quantity: number;
    subtotal: number;
}

export interface TransactionDTO {
    id: number;
    code: string;
    userId: number;
    items: TransactionItemDTO[];
    totalAmount: number;
    paymentMethod: string;
    status: string;
    transactionDate: string;
    receipt?: string;
}

export interface ReportSummaryDTO {
    todayRevenue: number;
    todayTrxCount: number;
    totalRevenue: number;
    totalTrxCount: number;
    lowStockCount: number;
    lowStockProducts: ProductDTO[];
}

export interface UserDTO {
    id: number;
    username: string;
    fullName: string;
    role: string;
    isActive: boolean;
}

// ==================== TOPIK B: INVENTORY & SUPPLIER ====================

export interface SupplierDTO {
    id: number;
    name: string;
    contactPerson: string;
    phone: string;
    email: string;
    address: string;
    isActive: boolean;
    purchaseCount: number;
}

export interface PurchaseItemDTO {
    productId: number;
    productName: string;
    unitCost: number;
    quantity: number;
    subtotal: number;
}

export interface PurchaseDTO {
    id: number;
    code: string;
    supplierId: number;
    supplierName?: string;
    userId: number;
    items: PurchaseItemDTO[];
    totalCost: number;
    totalQuantity: number;
    note: string;
    purchaseDate: string;
}

export interface StockMovementDTO {
    id: number;
    productId: number;
    productName?: string;
    movementType: string;   // IN | OUT | ADJUSTMENT
    quantityChange: number; // + masuk, - keluar
    stockBefore: number;
    stockAfter: number;
    referenceType: string;  // SALE | SALE_CANCEL | PURCHASE | ADJUSTMENT | INITIAL
    referenceCode: string;
    note: string;
    userId: number | null;
    userName?: string;
    createdAt: string;
}

/** B.6 — rincian nilai inventory satu kategori. */
export interface CategoryValuationDTO {
    categoryId: number;
    categoryName: string;
    productCount: number;
    totalUnits: number;
    totalValue: number;
}

/** B.6 — Stock Valuation Report: Σ (stok × harga) produk aktif. */
export interface StockValuationDTO {
    totalValue: number;
    totalUnits: number;
    productCount: number;
    categories: CategoryValuationDTO[];
}

/** Amplop standar semua response API. */
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}
