import { DatabaseConnection } from "../database/connection";
import { ValidationError } from "../errors/AppError";
import { Product } from "../models/Product";
import { Purchase, PurchaseDetail } from "../models/Purchase";
import { StockMovement } from "../models/StockMovement";
import { ProductRepository } from "../repositories/ProductRepository";
import { PurchaseRepository } from "../repositories/PurchaseRepository";
import { StockMovementRepository } from "../repositories/StockMovementRepository";
import { SupplierRepository } from "../repositories/SupplierRepository";
import { jakartaDateString } from "../utils/datetime";

/**
 * InventoryService — business logic inti Topik B (Manajemen Stok Lanjutan):
 *
 * 1. receiveStock  — penerimaan stok dari supplier (pembelian): insert
 *    purchases + purchase_details, tambah stok produk, DAN catat
 *    stock_movements — semuanya dalam SATU db.transaction() (atomik).
 * 2. adjustStock   — penyesuaian stok manual (stock opname / barang rusak),
 *    juga atomik dengan pencatatan movement-nya.
 * 3. getMovements / getStockCard — riwayat ledger stok.
 */
export class InventoryService {
    constructor(
        private productRepo: ProductRepository,
        private supplierRepo: SupplierRepository,
        private purchaseRepo: PurchaseRepository,
        private movementRepo: StockMovementRepository
    ) {}

    // ==================== PENERIMAAN STOK (PEMBELIAN) ====================

    receiveStock(
        userId: number,
        supplierId: number,
        items: { productId: number; quantity: number; unitCost: number }[],
        note: string = ""
    ): Purchase {
        if (userId <= 0) {
            throw new ValidationError("User ID tidak valid — silakan login ulang");
        }
        if (items.length === 0) {
            throw new ValidationError("Pembelian harus memiliki minimal 1 item");
        }

        const supplier = this.supplierRepo.findById(supplierId);
        if (!supplier.isActive) {
            throw new ValidationError(`Supplier "${supplier.name}" sudah tidak aktif`);
        }

        const details: PurchaseDetail[] = items.map((item) => {
            if (item.quantity <= 0) {
                throw new ValidationError("Quantity harus lebih dari 0");
            }
            if (item.unitCost < 0) {
                throw new ValidationError("Harga beli tidak boleh negatif");
            }

            const product = this.productRepo.findById(item.productId);

            return {
                productId: product.id,
                productName: product.name,
                unitCost: item.unitCost,
                quantity: item.quantity,
                subtotal: item.unitCost * item.quantity,
            };
        });

        const totalCost = details.reduce((sum, detail) => sum + detail.subtotal, 0);
        const purchaseCode = this.generatePurchaseCode();

        const db = DatabaseConnection.getInstance();
        const execute = db.transaction(() => {
            const purchase = this.purchaseRepo.create(
                purchaseCode,
                supplierId,
                userId,
                details,
                totalCost,
                note
            );

            // Tambah stok + catat movement per item — satu unit atomik
            // dengan insert purchase di atas.
            for (const detail of details) {
                const { stockBefore, stockAfter } =
                    this.productRepo.updateStock(detail.productId, detail.quantity);

                this.movementRepo.create({
                    productId: detail.productId,
                    movementType: "IN",
                    quantityChange: detail.quantity,
                    stockBefore,
                    stockAfter,
                    referenceType: "PURCHASE",
                    referenceCode: purchase.code,
                    note: note || `Pembelian dari ${supplier.name}`,
                    userId,
                });
            }

            return purchase;
        });

        return execute();
    }

    getAllPurchases(): Purchase[] {
        return this.purchaseRepo.findAll();
    }

    getPurchaseById(id: number): Purchase {
        return this.purchaseRepo.findById(id);
    }

    // ==================== PENYESUAIAN STOK (STOCK OPNAME) ====================

    /**
     * Set stok produk ke nilai baru (hasil hitung fisik / barang rusak).
     * Selisihnya dicatat sebagai movement ADJUSTMENT.
     */
    adjustStock(userId: number, productId: number, newStock: number, note: string): StockMovement {
        if (userId <= 0) {
            throw new ValidationError("User ID tidak valid — silakan login ulang");
        }
        if (newStock < 0) {
            throw new ValidationError("Stok baru tidak boleh negatif");
        }
        if (!note || note.trim().length === 0) {
            throw new ValidationError("Alasan penyesuaian stok wajib diisi");
        }

        const product = this.productRepo.findById(productId);
        const change = newStock - product.stock;

        if (change === 0) {
            throw new ValidationError(
                `Stok ${product.name} sudah ${product.stock} — tidak ada yang perlu disesuaikan`
            );
        }

        const db = DatabaseConnection.getInstance();
        const execute = db.transaction(() => {
            const { stockBefore, stockAfter } = this.productRepo.updateStock(productId, change);

            return this.movementRepo.create({
                productId,
                movementType: "ADJUSTMENT",
                quantityChange: change,
                stockBefore,
                stockAfter,
                referenceType: "ADJUSTMENT",
                note: note.trim(),
                userId,
            });
        });

        return execute();
    }

    // ==================== RIWAYAT & LAPORAN ====================

    getMovements(filter: {
        productId?: number;
        movementType?: string;
        limit?: number;
    } = {}): StockMovement[] {
        return this.movementRepo.findRecent(filter);
    }

    /** Kartu stok: riwayat lengkap satu produk, dari yang terlama. */
    getStockCard(productId: number): StockMovement[] {
        this.productRepo.findById(productId); // pastikan produk ada
        return this.movementRepo.findByProduct(productId);
    }

    /** Produk yang stoknya sudah menyentuh batas minimum (perlu restock). */
    getLowStockProducts(): Product[] {
        return this.productRepo.findLowStock();
    }

    /**
     * B.6 — Stock Valuation Report.
     * Total nilai inventory = Σ (stok × harga) untuk produk AKTIF,
     * dengan rincian per kategori.
     *
     * Aturan teknis: murni collection operations (filter / reduce / Map) —
     * tanpa loop manual (for/while).
     */
    getStockValuation(): {
        totalValue: number;
        totalUnits: number;
        productCount: number;
        categories: {
            categoryId: number;
            productCount: number;
            totalUnits: number;
            totalValue: number;
        }[];
    } {
        // filter: hanya produk aktif yang dihitung nilainya
        const activeProducts = this.productRepo.findAll().filter(p => p.isActive);

        // reduce: total keseluruhan Σ (stok × harga)
        const totalValue = activeProducts.reduce((sum, p) => sum + p.stock * p.price, 0);
        const totalUnits = activeProducts.reduce((sum, p) => sum + p.stock, 0);

        // reduce ke Map: akumulasi rincian per kategori (key = categoryId)
        const byCategory = activeProducts.reduce((map, p) => {
            const entry = map.get(p.categoryId) ?? {
                categoryId: p.categoryId,
                productCount: 0,
                totalUnits: 0,
                totalValue: 0,
            };
            return map.set(p.categoryId, {
                categoryId: p.categoryId,
                productCount: entry.productCount + 1,
                totalUnits: entry.totalUnits + p.stock,
                totalValue: entry.totalValue + p.stock * p.price,
            });
        }, new Map<number, { categoryId: number; productCount: number; totalUnits: number; totalValue: number }>());

        return {
            totalValue,
            totalUnits,
            productCount: activeProducts.length,
            // Kategori bernilai terbesar tampil dulu
            categories: [...byCategory.values()].sort((a, b) => b.totalValue - a.totalValue),
        };
    }

    // ==================== PRIVATE ====================

    /** Format: PO-YYYYMMDD-XXXX (nomor urut per hari, kalender WIB). */
    private generatePurchaseCode(): string {
        const today = jakartaDateString();
        const sequence = this.purchaseRepo.countByDate(today) + 1;
        return `PO-${today.replace(/-/g, "")}-${String(sequence).padStart(4, "0")}`;
    }
}
