import Database from "better-sqlite3";
export declare class DatabaseConnection {
    private static instance;
    static getInstance(dbPath?: string): Database.Database;
    static initialize(dbPath?: string): void;
    /**
     * Migrasi Topik B (Inventory & Supplier) untuk pos.db yang sudah ada
     * SEBELUM modul ini dibuat. Idempotent — aman dipanggil berulang kali.
     * Database baru tidak butuh ini (schema.sql sudah memuat DDL yang sama).
     */
    static migrateInventory(): void;
    static close(): void;
}
//# sourceMappingURL=connection.d.ts.map