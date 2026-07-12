import { Product } from "../models/Product";
import { ProductRepository } from "../repositories/ProductRepository";
import { CategoryDbRepository } from "../repositories/CategoryDbRepository";
import { StockMovementRepository } from "../repositories/StockMovementRepository";
export declare class ProductService {
    private productRepo;
    private categoryRepo;
    private movementRepo;
    constructor(productRepo: ProductRepository, categoryRepo: CategoryDbRepository, movementRepo: StockMovementRepository);
    getAllProducts(): Product[];
    getProductById(id: number): Product;
    searchProducts(keyword: string): Product[];
    createProduct(data: {
        sku: string;
        name: string;
        categoryId: number;
        price: number;
        stock: number;
        description?: string;
        minStock?: number;
        userId?: number;
    }): Product;
    updateProduct(id: number, data: {
        name?: string;
        price?: number;
        stock?: number;
        categoryId?: number;
        description?: string;
        minStock?: number;
        userId?: number;
    }): Product;
    deleteProduct(id: number): void;
    getLowStockProducts(): Product[];
}
//# sourceMappingURL=ProductService.d.ts.map