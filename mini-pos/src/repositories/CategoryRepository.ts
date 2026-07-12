import { BaseRepository } from "./BaseRepository";
import { Category } from "../models/Category";

export class CategoryRepository extends BaseRepository<Category>{
    search(keyword: string): Category[]{
        const lower = keyword.toLowerCase();
        return this.items.filter(c =>
            c.name.toLowerCase().includes(lower)
        );
    }

    /**
     * Cari kategori berdasarkan nama (exact match, case-insensitive).
     */
    findByName(name: string): Category | undefined {
        return this.items.find(c =>
            c.name.toLowerCase() === name.toLowerCase()
        );
    }
}