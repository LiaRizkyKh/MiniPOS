import { BaseRepository } from "./BaseRepository";
import { Category } from "../models/Category";
export declare class CategoryRepository extends BaseRepository<Category> {
    search(keyword: string): Category[];
    /**
     * Cari kategori berdasarkan nama (exact match, case-insensitive).
     */
    findByName(name: string): Category | undefined;
}
//# sourceMappingURL=CategoryRepository.d.ts.map