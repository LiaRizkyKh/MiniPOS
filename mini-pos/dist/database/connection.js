"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseConnection = void 0;
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const fs_1 = require("fs");
const path_1 = require("path");
class DatabaseConnection {
    static instance = null;
    static getInstance(dbPath = "pos.db") {
        if (!DatabaseConnection.instance) {
            DatabaseConnection.instance = new better_sqlite3_1.default(dbPath);
            DatabaseConnection.instance.pragma("journal_mode = WAL");
            DatabaseConnection.instance.pragma("foreign_keys = ON");
            console.log(`[DB] Connected to ${dbPath}`);
        }
        return DatabaseConnection.instance;
    }
    static initialize(dbPath = "pos.db") {
        const db = DatabaseConnection.getInstance(dbPath);
        const resolveSqlPath = (fileName) => {
            const candidates = [
                (0, path_1.join)(__dirname, fileName),
                (0, path_1.join)(process.cwd(), "dist", "database", fileName),
                (0, path_1.join)(process.cwd(), "src", "database", fileName),
            ];
            const sqlPath = candidates.find((candidate) => (0, fs_1.existsSync)(candidate));
            if (!sqlPath) {
                throw new Error(`[DB] SQL file not found: ${fileName}`);
            }
            return sqlPath;
        };
        const schemaSQL = (0, fs_1.readFileSync)(resolveSqlPath("schema.sql"), "utf-8");
        const seedSQL = (0, fs_1.readFileSync)(resolveSqlPath("seed.sql"), "utf-8");
        db.exec(schemaSQL);
        db.exec(seedSQL);
        console.log("[DB] Schema created and data seeded");
    }
    /**
     * Migrasi Topik B (Inventory & Supplier) untuk pos.db yang sudah ada
     * SEBELUM modul ini dibuat. Idempotent — aman dipanggil berulang kali.
     * Database baru tidak butuh ini (schema.sql sudah memuat DDL yang sama).
     */
    static migrateInventory() {
        const db = DatabaseConnection.getInstance();
        const hasMinStock = db.prepare("SELECT COUNT(*) AS total FROM pragma_table_info('products') WHERE name = 'min_stock'").get();
        if (hasMinStock.total === 0) {
            db.exec("ALTER TABLE products ADD COLUMN min_stock INTEGER NOT NULL DEFAULT 5 CHECK(min_stock >= 0)");
            console.log("[DB] Migrasi: kolom products.min_stock ditambahkan");
        }
        const hasMovements = db.prepare("SELECT COUNT(*) AS total FROM sqlite_master WHERE type = 'table' AND name = 'stock_movements'").get();
        if (hasMovements.total > 0)
            return;
        console.log("[DB] Migrasi: membuat tabel suppliers, purchases, purchase_details, stock_movements...");
        db.exec(`
            CREATE TABLE IF NOT EXISTS suppliers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                contact_person TEXT DEFAULT '',
                phone TEXT NOT NULL,
                email TEXT DEFAULT '',
                address TEXT DEFAULT '',
                is_active INTEGER DEFAULT 1,
                created_at TEXT DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS purchases (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                purchase_code TEXT UNIQUE NOT NULL,
                supplier_id INTEGER NOT NULL,
                user_id INTEGER NOT NULL,
                total_cost REAL NOT NULL CHECK(total_cost >= 0),
                note TEXT DEFAULT '',
                purchase_date TEXT DEFAULT (datetime('now')),
                FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
                FOREIGN KEY (user_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS purchase_details (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                purchase_id INTEGER NOT NULL,
                product_id INTEGER NOT NULL,
                product_name TEXT NOT NULL,
                unit_cost REAL NOT NULL CHECK(unit_cost >= 0),
                quantity INTEGER NOT NULL CHECK(quantity > 0),
                subtotal REAL NOT NULL,
                FOREIGN KEY (purchase_id) REFERENCES purchases(id),
                FOREIGN KEY (product_id) REFERENCES products(id)
            );

            CREATE TABLE IF NOT EXISTS stock_movements (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id INTEGER NOT NULL,
                movement_type TEXT NOT NULL CHECK(movement_type IN ('IN', 'OUT', 'ADJUSTMENT')),
                quantity_change INTEGER NOT NULL CHECK(quantity_change <> 0),
                stock_before INTEGER NOT NULL CHECK(stock_before >= 0),
                stock_after INTEGER NOT NULL CHECK(stock_after >= 0),
                reference_type TEXT NOT NULL CHECK(reference_type IN ('SALE', 'SALE_CANCEL', 'PURCHASE', 'ADJUSTMENT', 'INITIAL')),
                reference_code TEXT DEFAULT '',
                note TEXT DEFAULT '',
                user_id INTEGER,
                created_at TEXT DEFAULT (datetime('now')),
                FOREIGN KEY (product_id) REFERENCES products(id),
                FOREIGN KEY (user_id) REFERENCES users(id)
            );

            CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON stock_movements(product_id, created_at);
            CREATE INDEX IF NOT EXISTS idx_purchases_supplier ON purchases(supplier_id);
        `);
        // Seed minimal untuk DB lama: supplier contoh + ledger stok awal,
        // supaya halaman Inventori & Supplier tidak kosong.
        db.exec(`
            INSERT INTO suppliers (name, contact_person, phone, email, address) VALUES
                ('PT Sumber Pangan Jaya', 'Hendra Wijaya', '021-5550101', 'sales@sumberpangan.co.id', 'Jl. Raya Bogor KM 30, Jakarta Timur'),
                ('CV Berkah Minuman', 'Dewi Lestari', '0812-3456-7890', 'order@berkahminuman.id', 'Jl. Ahmad Yani No. 12, Bandung'),
                ('UD Sinar ATK', 'Agus Salim', '0813-9876-5432', '', 'Jl. Pasar Baru No. 5, Jakarta Pusat'),
                ('PT Rumah Tangga Sejahtera', 'Rina Marlina', '021-5550202', 'cs@rtsejahtera.co.id', 'Jl. Gatot Subroto No. 88, Tangerang');

            INSERT INTO stock_movements (product_id, movement_type, quantity_change, stock_before, stock_after, reference_type, reference_code, note, user_id)
            SELECT id, 'IN', stock, 0, stock, 'INITIAL', 'MIGRASI', 'Stok awal (migrasi Topik B)', NULL
            FROM products WHERE stock > 0;
        `);
        console.log("[DB] Migrasi Topik B selesai");
    }
    static close() {
        if (DatabaseConnection.instance) {
            DatabaseConnection.instance.close();
            DatabaseConnection.instance = null;
            console.log("[DB] Connection closed");
        }
    }
}
exports.DatabaseConnection = DatabaseConnection;
//# sourceMappingURL=connection.js.map