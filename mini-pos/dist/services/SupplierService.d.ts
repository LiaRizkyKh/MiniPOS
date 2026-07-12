import { Supplier } from "../models/Supplier";
import { SupplierRepository } from "../repositories/SupplierRepository";
/**
 * SupplierService — business logic manajemen supplier
 * (Topik B: Modul Inventory & Supplier). Pola sama dengan ProductService.
 */
export declare class SupplierService {
    private supplierRepo;
    constructor(supplierRepo: SupplierRepository);
    getAllSuppliers(): Supplier[];
    getSupplierById(id: number): Supplier;
    countPurchases(supplierId: number): number;
    createSupplier(data: {
        name: string;
        phone: string;
        contactPerson?: string;
        email?: string;
        address?: string;
    }): Supplier;
    updateSupplier(id: number, data: {
        name?: string;
        phone?: string;
        contactPerson?: string;
        email?: string;
        address?: string;
    }): Supplier;
    /**
     * Soft delete — supplier dengan riwayat pembelian tetap tersimpan
     * di database (foreign key purchases.supplier_id tetap valid).
     */
    deleteSupplier(id: number): void;
    private validate;
    private validateEmail;
}
//# sourceMappingURL=SupplierService.d.ts.map