import { Supplier } from "../models/Supplier";
import { SupplierRepository } from "../repositories/SupplierRepository";
import { ValidationError } from "../errors/AppError";

/**
 * SupplierService — business logic manajemen supplier
 * (Topik B: Modul Inventory & Supplier). Pola sama dengan ProductService.
 */
export class SupplierService {
    constructor(private supplierRepo: SupplierRepository) {}

    getAllSuppliers(): Supplier[] {
        return this.supplierRepo.findAll();
    }

    getSupplierById(id: number): Supplier {
        return this.supplierRepo.findById(id);
    }

    countPurchases(supplierId: number): number {
        return this.supplierRepo.countPurchases(supplierId);
    }

    createSupplier(data: {
        name: string;
        phone: string;
        contactPerson?: string;
        email?: string;
        address?: string;
    }): Supplier {
        this.validate(data.name, data.phone, data.email);
        return this.supplierRepo.create(data);
    }

    updateSupplier(id: number, data: {
        name?: string;
        phone?: string;
        contactPerson?: string;
        email?: string;
        address?: string;
    }): Supplier {
        if (data.name !== undefined && data.name.trim().length === 0) {
            throw new ValidationError("Nama supplier tidak boleh kosong");
        }
        if (data.phone !== undefined && data.phone.trim().length === 0) {
            throw new ValidationError("Telepon supplier tidak boleh kosong");
        }
        if (data.email) {
            this.validateEmail(data.email);
        }

        return this.supplierRepo.update(id, data);
    }

    /**
     * Soft delete — supplier dengan riwayat pembelian tetap tersimpan
     * di database (foreign key purchases.supplier_id tetap valid).
     */
    deleteSupplier(id: number): void {
        this.supplierRepo.delete(id);
    }

    private validate(name: string, phone: string, email?: string): void {
        if (!name || name.trim().length === 0) {
            throw new ValidationError("Nama supplier tidak boleh kosong");
        }
        if (!phone || phone.trim().length === 0) {
            throw new ValidationError("Telepon supplier tidak boleh kosong");
        }
        if (email) {
            this.validateEmail(email);
        }
    }

    private validateEmail(email: string): void {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            throw new ValidationError(`Format email tidak valid: ${email}`);
        }
    }
}
