import express from "express";
import cors from "cors";
import { existsSync } from "fs";
import { join } from "path";

import { DatabaseConnection } from "./database/connection";
import { ProductRepository } from "./repositories/ProductRepository";
import { CategoryDbRepository } from "./repositories/CategoryDbRepository";
import { TransactionRepository } from "./repositories/TransactionRepository";
import { UserDbRepository } from "./repositories/UserDbRepository";
import { SupplierRepository } from "./repositories/SupplierRepository";
import { PurchaseRepository } from "./repositories/PurchaseRepository";
import { StockMovementRepository } from "./repositories/StockMovementRepository";
import { ProductService } from "./services/ProductService";
import { CategoryService } from "./services/CategoryService";
import { TransactionService } from "./services/TransactionService";
import { UserService } from "./services/UserService";
import { AuthService } from "./services/AuthService";
import { SupplierService } from "./services/SupplierService";
import { InventoryService } from "./services/InventoryService";
import { PaymentFactory } from "./strategies/PaymentFactory";
import { SalesReport } from "./reports/SalesReport";
import { AppError, ValidationError } from "./errors/AppError";
import { jakartaDateString } from "./utils/datetime";
import { Product } from "./models/Product";
import { Category } from "./models/Category";
import { Transaction } from "./models/Transaction";
import { User } from "./models/User";
import { Supplier } from "./models/Supplier";
import { Purchase } from "./models/Purchase";
import { StockMovement } from "./models/StockMovement";
import {
    ProductDTO, CategoryDTO, TransactionDTO, UserDTO,
    SupplierDTO, PurchaseDTO, StockMovementDTO, StockValuationDTO,
} from "./types/dto";

const PORT = 3000;

// ==================== DATABASE BOOTSTRAP ====================
// Buat schema + seed data otomatis kalau pos.db belum ada.
const DB_PATH = join(process.cwd(), "pos.db");
if (!existsSync(DB_PATH)) {
    console.log("[DB] pos.db belum ada — membuat schema & seed data...");
    DatabaseConnection.initialize(DB_PATH);
} else {
    DatabaseConnection.getInstance(DB_PATH);
    // Topik B: pos.db lama belum punya tabel inventory — migrasi otomatis
    // (idempotent, tidak menyentuh data yang sudah ada).
    DatabaseConnection.migrateInventory();
}

// ==================== DEPENDENCY WIRING (OOP LAYERS) ====================
// Router (Express) → Service → Repository → SQLite
const productRepo = new ProductRepository();
const categoryRepo = new CategoryDbRepository();
const transactionRepo = new TransactionRepository();
const supplierRepo = new SupplierRepository();
const purchaseRepo = new PurchaseRepository();
const movementRepo = new StockMovementRepository();

const productService = new ProductService(productRepo, categoryRepo, movementRepo);
const categoryService = new CategoryService(categoryRepo);
const transactionService = new TransactionService(transactionRepo, productRepo, movementRepo);
const supplierService = new SupplierService(supplierRepo);
const inventoryService = new InventoryService(productRepo, supplierRepo, purchaseRepo, movementRepo);

const userRepo = new UserDbRepository();
const userService = new UserService(userRepo);
const authService = new AuthService();

// ==================== SERIALIZERS (Model → DTO) ====================
// Class instance punya private field (_sku, _name, ...) — JSON.stringify
// langsung akan bocorkan nama aneh itu. Serialize eksplisit ke DTO.

function toProductDTO(p: Product, categoryNames?: Map<number, string>): ProductDTO {
    const dto: ProductDTO = {
        id: p.id,
        sku: p.sku,
        name: p.name,
        categoryId: p.categoryId,
        price: p.price,
        stock: p.stock,
        minStock: p.minStock,
        description: p.description,
        isLowStock: p.isLowStock,
    };
    const categoryName = categoryNames?.get(p.categoryId);
    if (categoryName !== undefined) {
        dto.categoryName = categoryName;
    }
    return dto;
}

function toCategoryDTO(c: Category): CategoryDTO {
    return {
        id: c.id,
        name: c.name,
        description: c.description,
        productCount: categoryRepo.countProducts(c.id),
    };
}

function toTransactionDTO(t: Transaction, receipt?: string): TransactionDTO {
    const dto: TransactionDTO = {
        id: t.id,
        code: t.code,
        userId: t.userId,
        items: t.items,
        totalAmount: t.totalAmount,
        paymentMethod: t.paymentMethod,
        status: t.status,
        transactionDate: t.transactionDate.toISOString(),
    };
    if (receipt !== undefined) {
        dto.receipt = receipt;
    }
    return dto;
}

function toUserDTO(u: User): UserDTO {
    return {
        id: u.id,
        username: u.username,
        fullName: u.fullName,
        role: u.getRole(),
        isActive: u.isActive,
    };
}

function categoryNameMap(): Map<number, string> {
    return new Map(categoryRepo.findAll().map(c => [c.id, c.name]));
}

// ---------- Serializer Topik B (Inventory & Supplier) ----------

function toSupplierDTO(s: Supplier): SupplierDTO {
    return {
        id: s.id,
        name: s.name,
        contactPerson: s.contactPerson,
        phone: s.phone,
        email: s.email,
        address: s.address,
        isActive: s.isActive,
        purchaseCount: supplierService.countPurchases(s.id),
    };
}

function toPurchaseDTO(p: Purchase, supplierNames?: Map<number, string>): PurchaseDTO {
    const dto: PurchaseDTO = {
        id: p.id,
        code: p.code,
        supplierId: p.supplierId,
        userId: p.userId,
        items: p.items,
        totalCost: p.totalCost,
        totalQuantity: p.totalQuantity,
        note: p.note,
        purchaseDate: p.purchaseDate.toISOString(),
    };
    const supplierName = supplierNames?.get(p.supplierId);
    if (supplierName !== undefined) {
        dto.supplierName = supplierName;
    }
    return dto;
}

function toMovementDTO(
    m: StockMovement,
    productNames?: Map<number, string>,
    userNames?: Map<number, string>
): StockMovementDTO {
    const dto: StockMovementDTO = {
        id: m.id,
        productId: m.productId,
        movementType: m.movementType,
        quantityChange: m.quantityChange,
        stockBefore: m.stockBefore,
        stockAfter: m.stockAfter,
        referenceType: m.referenceType,
        referenceCode: m.referenceCode,
        note: m.note,
        userId: m.userId,
        createdAt: m.movementDate.toISOString(),
    };
    const productName = productNames?.get(m.productId);
    if (productName !== undefined) {
        dto.productName = productName;
    }
    if (m.userId !== null) {
        const userName = userNames?.get(m.userId);
        if (userName !== undefined) {
            dto.userName = userName;
        }
    }
    return dto;
}

function userNameMap(): Map<number, string> {
    return new Map(userService.getAllUsers().map(u => [u.id, u.fullName]));
}

// ==================== EXPRESS APP ====================
const app = express();
app.use(cors());
app.use(express.json());

// Sajikan frontend dari server yang sama → bisa dibuka di Electron DAN browser
app.use(express.static(join(process.cwd(), "public")));
app.use("/dist", express.static(join(process.cwd(), "dist")));
app.use("/vendor/pico", express.static(join(process.cwd(), "node_modules", "@picocss", "pico", "css")));

/**
 * Helper: bungkus route handler supaya error dari Service/Repository
 * (ValidationError 400, NotFoundError 404, dll) otomatis jadi response
 * JSON rapi — inilah pesan yang tampil di kotak alert View.
 */
function handle(fn: (req: express.Request, res: express.Response) => void) {
    return (req: express.Request, res: express.Response) => {
        try {
            fn(req, res);
        } catch (err) {
            const status = err instanceof AppError ? err.statusCode : 500;
            const message = err instanceof Error ? err.message : String(err);
            console.error(`[API] ${req.method} ${req.path} → ${status}: ${message}`);
            res.status(status).json({ success: false, error: message });
        }
    };
}

// ==================== PRODUCTS ====================

app.get("/api/products", handle((req, res) => {
    const keyword = String(req.query.search ?? "").trim();
    const categoryId = Number(req.query.categoryId ?? 0);

    let products = keyword
        ? productService.searchProducts(keyword)
        : productService.getAllProducts();

    if (categoryId > 0) {
        products = products.filter(p => p.categoryId === categoryId);
    }

    const names = categoryNameMap();
    res.json({ success: true, data: products.map(p => toProductDTO(p, names)) });
}));

app.post("/api/products", handle((req, res) => {
    const product = productService.createProduct(req.body);
    res.status(201).json({ success: true, data: toProductDTO(product, categoryNameMap()) });
}));

app.put("/api/products/:id", handle((req, res) => {
    const product = productService.updateProduct(Number(req.params.id), req.body);
    res.json({ success: true, data: toProductDTO(product, categoryNameMap()) });
}));

app.delete("/api/products/:id", handle((req, res) => {
    productService.deleteProduct(Number(req.params.id));
    res.json({ success: true });
}));

// ==================== CATEGORIES ====================

app.get("/api/categories", handle((_req, res) => {
    res.json({ success: true, data: categoryService.getAllCategories().map(toCategoryDTO) });
}));

app.post("/api/categories", handle((req, res) => {
    const category = categoryService.createCategory(req.body);
    res.status(201).json({ success: true, data: toCategoryDTO(category) });
}));

app.put("/api/categories/:id", handle((req, res) => {
    const category = categoryService.updateCategory(Number(req.params.id), req.body);
    res.json({ success: true, data: toCategoryDTO(category) });
}));

app.delete("/api/categories/:id", handle((req, res) => {
    categoryService.deleteCategory(Number(req.params.id));
    res.json({ success: true });
}));

// ==================== TRANSACTIONS (Tugas Take-Home #1) ====================

/**
 * POST /api/transactions/process
 * Body: {
 *   userId: number,
 *   items: [{ productId: number, quantity: number }],
 *   paymentMethod: "CASH" | "QRIS" | "TRANSFER",
 *   cashReceived?: number,   // wajib untuk CASH
 *   bankName?: string        // opsional untuk TRANSFER
 * }
 *
 * Atomik: TransactionService.checkout membungkus insert transaksi +
 * pemotongan stok dalam SATU db.transaction() — kalau satu langkah
 * gagal (mis. stok kurang), SEMUA di-rollback.
 */
app.post("/api/transactions/process", handle((req, res) => {
    const { userId, items, paymentMethod, cashReceived, bankName } = req.body;

    // exactOptionalPropertyTypes: properti opsional hanya boleh ada jika bernilai
    const options: { cashReceived?: number; bankName?: string } = {};
    if (cashReceived !== undefined && cashReceived !== null && cashReceived !== "") {
        options.cashReceived = Number(cashReceived);
    }
    if (bankName) {
        options.bankName = String(bankName);
    }
    const strategy = PaymentFactory.create(String(paymentMethod ?? ""), options);

    const transaction = transactionService.checkout(
        Number(userId ?? 0),
        Array.isArray(items) ? items : [],
        strategy
    );

    const receipt = transactionService.generateReceipt(transaction);
    console.log(`[TRX] ${transaction.code} sukses — Rp ${transaction.totalAmount.toLocaleString("id-ID")}`);

    res.status(201).json({ success: true, data: toTransactionDTO(transaction, receipt) });
}));

app.get("/api/transactions", handle((_req, res) => {
    res.json({
        success: true,
        data: transactionService.getAllTransaction().map(t => toTransactionDTO(t)),
    });
}));

/** GET /api/transactions/range?start=YYYY-MM-DD&end=YYYY-MM-DD — untuk halaman Report. */
app.get("/api/transactions/range", handle((req, res) => {
    const start = String(req.query.start ?? "").trim();
    const end = String(req.query.end ?? "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) {
        throw new ValidationError("Parameter start/end harus berformat YYYY-MM-DD");
    }
    res.json({
        success: true,
        data: transactionService.getByDateRange(start, end).map(t => toTransactionDTO(t)),
    });
}));

// ==================== AUTH ====================

app.post("/api/auth/login", handle((req, res) => {
    const { username, password } = req.body;
    const user = authService.login(String(username ?? ""), String(password ?? ""));
    res.json({ success: true, data: toUserDTO(user) });
}));

// ==================== USERS (admin only) ====================

app.get("/api/users", handle((_req, res) => {
    res.json({ success: true, data: userService.getAllUsers().map(toUserDTO) });
}));

app.post("/api/users", handle((req, res) => {
    const user = userService.createUser(req.body);
    res.status(201).json({ success: true, data: toUserDTO(user) });
}));

app.put("/api/users/:id", handle((req, res) => {
    const user = userService.updateUser(Number(req.params.id), req.body);
    res.json({ success: true, data: toUserDTO(user) });
}));

app.delete("/api/users/:id", handle((req, res) => {
    userService.deleteUser(Number(req.params.id));
    res.json({ success: true });
}));

// ==================== REPORTS (Tugas Take-Home #2) ====================

app.get("/api/reports/summary", handle((_req, res) => {
    const report = new SalesReport(transactionService.getAllTransaction());
    const today = jakartaDateString();
    const daily = report.dailySummary(today);
    const lowStock = productService.getLowStockProducts();
    const names = categoryNameMap();

    res.json({
        success: true,
        data: {
            todayRevenue: daily.revenue,
            todayTrxCount: daily.count,
            totalRevenue: report.totalRevenue(),
            totalTrxCount: report.successfulTransactionCount(),
            lowStockCount: lowStock.length,
            lowStockProducts: lowStock.map(p => toProductDTO(p, names)),
        },
    });
}));

// ==================== TOPIK B: SUPPLIERS ====================

app.get("/api/suppliers", handle((_req, res) => {
    res.json({ success: true, data: supplierService.getAllSuppliers().map(toSupplierDTO) });
}));

app.post("/api/suppliers", handle((req, res) => {
    const supplier = supplierService.createSupplier(req.body);
    res.status(201).json({ success: true, data: toSupplierDTO(supplier) });
}));

app.put("/api/suppliers/:id", handle((req, res) => {
    const supplier = supplierService.updateSupplier(Number(req.params.id), req.body);
    res.json({ success: true, data: toSupplierDTO(supplier) });
}));

app.delete("/api/suppliers/:id", handle((req, res) => {
    supplierService.deleteSupplier(Number(req.params.id));
    res.json({ success: true });
}));

// ==================== TOPIK B: INVENTORY ====================

/**
 * POST /api/purchases — penerimaan stok dari supplier.
 * Body: {
 *   userId: number,
 *   supplierId: number,
 *   items: [{ productId: number, quantity: number, unitCost: number }],
 *   note?: string
 * }
 *
 * Atomik: InventoryService.receiveStock membungkus insert purchases +
 * purchase_details + penambahan stok + pencatatan stock_movements
 * dalam SATU db.transaction() — kalau satu langkah gagal, SEMUA rollback.
 */
app.post("/api/purchases", handle((req, res) => {
    const { userId, supplierId, items, note } = req.body;

    const purchase = inventoryService.receiveStock(
        Number(userId ?? 0),
        Number(supplierId ?? 0),
        Array.isArray(items) ? items.map((item: any) => ({
            productId: Number(item.productId),
            quantity: Number(item.quantity),
            unitCost: Number(item.unitCost),
        })) : [],
        String(note ?? "")
    );

    console.log(`[INV] ${purchase.code} — ${purchase.totalQuantity} unit diterima, Rp ${purchase.totalCost.toLocaleString("id-ID")}`);
    res.status(201).json({
        success: true,
        data: toPurchaseDTO(purchase, supplierRepo.nameMap()),
    });
}));

app.get("/api/purchases", handle((_req, res) => {
    const names = supplierRepo.nameMap();
    res.json({
        success: true,
        data: inventoryService.getAllPurchases().map(p => toPurchaseDTO(p, names)),
    });
}));

/**
 * GET /api/stock-movements?productId=&type=&limit= — ledger perubahan stok.
 * Semua perubahan stok (penjualan, pembelian, penyesuaian) tercatat di sini.
 */
app.get("/api/stock-movements", handle((req, res) => {
    const filter: { productId?: number; movementType?: string; limit?: number } = {};
    const productId = Number(req.query.productId ?? 0);
    const movementType = String(req.query.type ?? "").trim().toUpperCase();
    const limit = Number(req.query.limit ?? 0);

    if (productId > 0) filter.productId = productId;
    if (movementType) filter.movementType = movementType;
    if (limit > 0) filter.limit = limit;

    const productNames = productRepo.nameMap();
    const userNames = userNameMap();
    res.json({
        success: true,
        data: inventoryService.getMovements(filter).map(m => toMovementDTO(m, productNames, userNames)),
    });
}));

/**
 * POST /api/inventory/adjust — penyesuaian stok manual (stock opname).
 * Body: { userId: number, productId: number, newStock: number, note: string }
 */
app.post("/api/inventory/adjust", handle((req, res) => {
    const { userId, productId, newStock, note } = req.body;

    const movement = inventoryService.adjustStock(
        Number(userId ?? 0),
        Number(productId ?? 0),
        Number(newStock ?? -1),
        String(note ?? "")
    );

    console.log(`[INV] Penyesuaian stok produk #${movement.productId}: ${movement.stockBefore} → ${movement.stockAfter}`);
    res.status(201).json({
        success: true,
        data: toMovementDTO(movement, productRepo.nameMap(), userNameMap()),
    });
}));

/**
 * GET /api/inventory/valuation — B.6 Stock Valuation Report.
 * Total nilai inventory Σ (stok × harga) produk aktif + rincian per kategori.
 * Perhitungan di InventoryService (filter/reduce/Map); route hanya
 * melengkapi nama kategori (serialisasi DTO).
 */
app.get("/api/inventory/valuation", handle((_req, res) => {
    const valuation = inventoryService.getStockValuation();
    const names = categoryNameMap();

    const data: StockValuationDTO = {
        totalValue: valuation.totalValue,
        totalUnits: valuation.totalUnits,
        productCount: valuation.productCount,
        categories: valuation.categories.map(c => ({
            ...c,
            categoryName: names.get(c.categoryId) ?? `#${c.categoryId}`,
        })),
    };

    res.json({ success: true, data });
}));

/** GET /api/inventory/low-stock — produk yang stoknya <= min_stock. */
app.get("/api/inventory/low-stock", handle((_req, res) => {
    const names = categoryNameMap();
    res.json({
        success: true,
        data: inventoryService.getLowStockProducts().map(p => toProductDTO(p, names)),
    });
}));

// ==================== START ====================

app.listen(PORT, () => {
    console.log("========================================");
    console.log("  Mini POS API Backend");
    console.log(`  ✅ Terkoneksi ke Database: ${DB_PATH}`);
    console.log(`  🚀 Server jalan di http://localhost:${PORT}`);
    console.log("  (buka URL itu di browser, atau jalankan");
    console.log("   'npm run electron:dev' di terminal lain)");
    console.log("========================================");
});
