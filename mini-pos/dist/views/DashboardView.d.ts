import { ProductDTO } from "../types/dto";
export declare class DashboardView {
    renderMetrics(data: {
        revenue: number;
        trxCount: number;
        lowStockCount: number;
    }): void;
    renderLowStockTable(products: ProductDTO[]): void;
}
//# sourceMappingURL=DashboardView.d.ts.map