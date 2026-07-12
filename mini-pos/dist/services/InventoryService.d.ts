import { Product } from "../models/Product";
import { Purchase } from "../models/Purchase";
import { StockMovement } from "../models/StockMovement";
import { ProductRepository } from "../repositories/ProductRepository";
import { PurchaseRepository } from "../repositories/PurchaseRepository";
import { StockMovementRepository } from "../repositories/StockMovementRepository";
import { SupplierRepository } from "../repositories/SupplierRepository";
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
export declare class InventoryService {
    private productRepo;
    private supplierRepo;
    private purchaseRepo;
    private movementRepo;
    constructor(productRepo: ProductRepository, supplierRepo: SupplierRepository, purchaseRepo: PurchaseRepository, movementRepo: StockMovementRepository);
    receiveStock(userId: number, supplierId: number, items: {
        productId: number;
        quantity: number;
        unitCost: number;
    }[], note?: string): Purchase;
    getAllPurchases(): Purchase[];
    getPurchaseById(id: number): Purchase;
    /**
     * Set stok produk ke nilai baru (hasil hitung fisik / barang rusak).
     * Selisihnya dicatat sebagai movement ADJUSTMENT.
     */
    adjustStock(userId: number, productId: number, newStock: number, note: string): StockMovement;
    getMovements(filter?: {
        productId?: number;
        movementType?: string;
        limit?: number;
    }): StockMovement[];
    /** Kartu stok: riwayat lengkap satu produk, dari yang terlama. */
    getStockCard(productId: number): StockMovement[];
    /** Produk yang stoknya sudah menyentuh batas minimum (perlu restock). */
    getLowStockProducts(): Product[];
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
    };
    /** Format: PO-YYYYMMDD-XXXX (nomor urut per hari, kalender WIB). */
    private generatePurchaseCode;
}
//# sourceMappingURL=InventoryService.d.ts.map