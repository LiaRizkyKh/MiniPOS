import { BrowserAPI } from "../utils/BrowserAPI";
/**
 * ProductController — menghubungkan ProductView ↔ Backend API.
 *
 * View menangkap event → Controller memanggil API → hasil (data/error)
 * dikembalikan ke View untuk dirender. Error validasi dari Backend
 * (mis. SKU duplikat, kategori tidak ada) tampil apa adanya di alert box.
 */
export declare class ProductController {
    private view;
    private api;
    private keyword;
    private categoryId;
    constructor(api: BrowserAPI);
    private handleSave;
    private handleUpdate;
    private handleDelete;
    private loadProducts;
    private loadCategories;
}
//# sourceMappingURL=ProductController.d.ts.map