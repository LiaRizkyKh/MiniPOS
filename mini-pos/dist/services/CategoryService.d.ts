import { Category } from "../models/Category";
import { CategoryDbRepository } from "../repositories/CategoryDbRepository";
export declare class CategoryService {
    private categoryRepo;
    constructor(categoryRepo: CategoryDbRepository);
    getAllCategories(): Category[];
    getCategoryById(id: number): Category;
    countProducts(categoryId: number): number;
    createCategory(data: {
        name: string;
        description?: string;
    }): Category;
    updateCategory(id: number, data: {
        name?: string;
        description?: string;
    }): Category;
    deleteCategory(id: number): void;
}
//# sourceMappingURL=CategoryService.d.ts.map