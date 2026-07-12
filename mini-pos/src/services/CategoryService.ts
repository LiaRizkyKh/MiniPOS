import { Category } from "../models/Category";
import { CategoryDbRepository } from "../repositories/CategoryDbRepository";
import { ValidationError } from "../errors/AppError";

export class CategoryService {
    constructor(private categoryRepo: CategoryDbRepository) {}

    getAllCategories(): Category[] {
        return this.categoryRepo.findAll();
    }

    getCategoryById(id: number): Category {
        return this.categoryRepo.findById(id);
    }

    countProducts(categoryId: number): number {
        return this.categoryRepo.countProducts(categoryId);
    }

    createCategory(data: { name: string; description?: string }): Category {
        if (!data.name || data.name.trim().length === 0) {
            throw new ValidationError("Nama kategori tidak boleh kosong");
        }
        return this.categoryRepo.create({
            name: data.name.trim(),
            description: data.description?.trim() ?? "",
        });
    }

    updateCategory(id: number, data: { name?: string; description?: string }): Category {
        if (data.name !== undefined && data.name.trim().length === 0) {
            throw new ValidationError("Nama kategori tidak boleh kosong");
        }
        return this.categoryRepo.update(id, data);
    }

    deleteCategory(id: number): void {
        this.categoryRepo.delete(id);
    }
}
