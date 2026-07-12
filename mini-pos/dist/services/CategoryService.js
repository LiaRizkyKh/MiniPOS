"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryService = void 0;
const AppError_1 = require("../errors/AppError");
class CategoryService {
    categoryRepo;
    constructor(categoryRepo) {
        this.categoryRepo = categoryRepo;
    }
    getAllCategories() {
        return this.categoryRepo.findAll();
    }
    getCategoryById(id) {
        return this.categoryRepo.findById(id);
    }
    countProducts(categoryId) {
        return this.categoryRepo.countProducts(categoryId);
    }
    createCategory(data) {
        if (!data.name || data.name.trim().length === 0) {
            throw new AppError_1.ValidationError("Nama kategori tidak boleh kosong");
        }
        return this.categoryRepo.create({
            name: data.name.trim(),
            description: data.description?.trim() ?? "",
        });
    }
    updateCategory(id, data) {
        if (data.name !== undefined && data.name.trim().length === 0) {
            throw new AppError_1.ValidationError("Nama kategori tidak boleh kosong");
        }
        return this.categoryRepo.update(id, data);
    }
    deleteCategory(id) {
        this.categoryRepo.delete(id);
    }
}
exports.CategoryService = CategoryService;
//# sourceMappingURL=CategoryService.js.map