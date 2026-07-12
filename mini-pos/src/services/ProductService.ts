import { Product } from "../models/Product";
import { ProductRepository } from "../repositories/ProductRepository";
import { CategoryDbRepository } from "../repositories/CategoryDbRepository";
import { StockMovementRepository } from "../repositories/StockMovementRepository";
import { DatabaseConnection } from "../database/connection";
import { ValidationError } from "../errors/AppError";

export class ProductService {
    constructor (
        private productRepo: ProductRepository,
        private categoryRepo: CategoryDbRepository,
        private movementRepo: StockMovementRepository
    ) {}

    getAllProducts(): Product[] {
        return this.productRepo.findAll();
    }

    getProductById(id: number): Product {
        return this.productRepo.findById(id);
    }

    searchProducts(keyword: string): Product[] {
        if (!keyword || keyword.trim().length === 0) {
            return this.productRepo.findAll();
        }

        return this.productRepo.search(keyword.trim());
    }

    createProduct(data: {
        sku: string;
        name: string;
        categoryId: number;
        price: number;
        stock: number;
        description?: string;
        minStock?: number;
        userId?: number;
    }): Product {
        try {
            this.categoryRepo.findById(data.categoryId);
        } catch {
            throw new ValidationError(`Kategori dengan ID ${data.categoryId} tidak ditemukan`);
        }

        const existing = this.productRepo.findBySku(data.sku);
        if (existing) {
            throw new ValidationError(`SKU '${data.sku}' sudah digunakan oleh produk "${existing.name}"`)
        }

        if (data.price <= 0) throw new ValidationError("Harga harus lebih dari 0");
        if (data.stock < 0) throw new ValidationError("Stok tidak boleh negatif");
        if (data.minStock !== undefined && data.minStock < 0) {
            throw new ValidationError("Batas minimum stok tidak boleh negatif");
        }
        if (!data.name || data.name.trim().length === 0){
            throw new ValidationError("Nama produk tidak boleh kosong");
        }

        // Topik B: stok awal produk baru juga tercatat di ledger
        // stock_movements — atomik dengan insert produknya.
        const db = DatabaseConnection.getInstance();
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

    updateProduct(id: number, data: {
        name?: string;
        price?: number;
        stock?: number;
        categoryId?: number;
        description?: string;
        minStock?: number;
        userId?: number;
    }): Product {
        if (data.price !== undefined && data.price <= 0) {
            throw new ValidationError("Harga harus lebih dari 0");
        }
        if (data.minStock !== undefined && data.minStock < 0) {
            throw new ValidationError("Batas minimum stok tidak boleh negatif");
        }
        if (data.stock !== undefined && data.stock < 0) {
            throw new ValidationError("Stok tidak boleh negatif");
        }

        // Topik B: perubahan stok lewat form edit produk dicatat sebagai
        // ADJUSTMENT di ledger — update + movement dalam satu transaction.
        const current = this.productRepo.findById(id);
        const stockChange = data.stock !== undefined ? data.stock - current.stock : 0;

        const db = DatabaseConnection.getInstance();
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

    deleteProduct(id: number): void{
        this.productRepo.delete(id);
    }

    getLowStockProducts(): Product[] {
        return this.productRepo.findLowStock();
    }
}