"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductService = void 0;
const connection_1 = require("../database/connection");
const AppError_1 = require("../errors/AppError");
class ProductService {
    productRepo;
    categoryRepo;
    movementRepo;
    constructor(productRepo, categoryRepo, movementRepo) {
        this.productRepo = productRepo;
        this.categoryRepo = categoryRepo;
        this.movementRepo = movementRepo;
    }
    getAllProducts() {
        return this.productRepo.findAll();
    }
    getProductById(id) {
        return this.productRepo.findById(id);
    }
    searchProducts(keyword) {
        if (!keyword || keyword.trim().length === 0) {
            return this.productRepo.findAll();
        }
        return this.productRepo.search(keyword.trim());
    }
    createProduct(data) {
        try {
            this.categoryRepo.findById(data.categoryId);
        }
        catch {
            throw new AppError_1.ValidationError(`Kategori dengan ID ${data.categoryId} tidak ditemukan`);
        }
        const existing = this.productRepo.findBySku(data.sku);
        if (existing) {
            throw new AppError_1.ValidationError(`SKU '${data.sku}' sudah digunakan oleh produk "${existing.name}"`);
        }
        if (data.price <= 0)
            throw new AppError_1.ValidationError("Harga harus lebih dari 0");
        if (data.stock < 0)
            throw new AppError_1.ValidationError("Stok tidak boleh negatif");
        if (data.minStock !== undefined && data.minStock < 0) {
            throw new AppError_1.ValidationError("Batas minimum stok tidak boleh negatif");
        }
        if (!data.name || data.name.trim().length === 0) {
            throw new AppError_1.ValidationError("Nama produk tidak boleh kosong");
        }
        // Topik B: stok awal produk baru juga tercatat di ledger
        // stock_movements — atomik dengan insert produknya.
        const db = connection_1.DatabaseConnection.getInstance();
        const execute = db.transaction(() => {
            const product = this.productRepo.create(data);
            if (product.stock > 0) {
                this.movementRepo.create({
                    productId: product.id,
                    movementType: "IN",
                    quantityChange: product.stock,
                    stockBefore: 0,
                    stockAfter: product.stock,
                    referenceType: "INITIAL",
                    note: "Stok awal produk baru",
                    userId: data.userId ?? null,
                });
            }
            return product;
        });
        return execute();
    }
    updateProduct(id, data) {
        if (data.price !== undefined && data.price <= 0) {
            throw new AppError_1.ValidationError("Harga harus lebih dari 0");
        }
        if (data.minStock !== undefined && data.minStock < 0) {
            throw new AppError_1.ValidationError("Batas minimum stok tidak boleh negatif");
        }
        if (data.stock !== undefined && data.stock < 0) {
            throw new AppError_1.ValidationError("Stok tidak boleh negatif");
        }
        // Topik B: perubahan stok lewat form edit produk dicatat sebagai
        // ADJUSTMENT di ledger — update + movement dalam satu transaction.
        const current = this.productRepo.findById(id);
        const stockChange = data.stock !== undefined ? data.stock - current.stock : 0;
        const db = connection_1.DatabaseConnection.getInstance();
        const execute = db.transaction(() => {
            const product = this.productRepo.update(id, data);
            if (stockChange !== 0) {
                this.movementRepo.create({
                    productId: id,
                    movementType: "ADJUSTMENT",
                    quantityChange: stockChange,
                    stockBefore: current.stock,
                    stockAfter: product.stock,
                    referenceType: "ADJUSTMENT",
                    note: "Penyesuaian stok via edit produk",
                    userId: data.userId ?? null,
                });
            }
            return product;
        });
        return execute();
    }
    deleteProduct(id) {
        this.productRepo.delete(id);
    }
    getLowStockProducts() {
        return this.productRepo.findLowStock();
    }
}
exports.ProductService = ProductService;
//# sourceMappingURL=ProductService.js.map