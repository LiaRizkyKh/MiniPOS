"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierService = void 0;
const AppError_1 = require("../errors/AppError");
/**
 * SupplierService — business logic manajemen supplier
 * (Topik B: Modul Inventory & Supplier). Pola sama dengan ProductService.
 */
class SupplierService {
    supplierRepo;
    constructor(supplierRepo) {
        this.supplierRepo = supplierRepo;
    }
    getAllSuppliers() {
        return this.supplierRepo.findAll();
    }
    getSupplierById(id) {
        return this.supplierRepo.findById(id);
    }
    countPurchases(supplierId) {
        return this.supplierRepo.countPurchases(supplierId);
    }
    createSupplier(data) {
        this.validate(data.name, data.phone, data.email);
        return this.supplierRepo.create(data);
    }
    updateSupplier(id, data) {
        if (data.name !== undefined && data.name.trim().length === 0) {
            throw new AppError_1.ValidationError("Nama supplier tidak boleh kosong");
        }
        if (data.phone !== undefined && data.phone.trim().length === 0) {
            throw new AppError_1.ValidationError("Telepon supplier tidak boleh kosong");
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
    deleteSupplier(id) {
        this.supplierRepo.delete(id);
    }
    validate(name, phone, email) {
        if (!name || name.trim().length === 0) {
            throw new AppError_1.ValidationError("Nama supplier tidak boleh kosong");
        }
        if (!phone || phone.trim().length === 0) {
            throw new AppError_1.ValidationError("Telepon supplier tidak boleh kosong");
        }
        if (email) {
            this.validateEmail(email);
        }
    }
    validateEmail(email) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            throw new AppError_1.ValidationError(`Format email tidak valid: ${email}`);
        }
    }
}
exports.SupplierService = SupplierService;
//# sourceMappingURL=SupplierService.js.map