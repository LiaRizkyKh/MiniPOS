INSERT INTO users (username, password, full_name, role) VALUES 
    ('admin', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', 'Administrator', 'ADMIN'),
    ('kasir01', 'f02b7c1e519e4fa436147f7e1399974f9510aa9c8e0cb8be29151eb540f9d214', 'Siti Rahayu', 'CASHIER'),
    ('kasir02', 'f02b7c1e519e4fa436147f7e1399974f9510aa9c8e0cb8be29151eb540f9d214', 'Budi Santoso', 'CASHIER');

INSERT INTO categories (name, description) VALUES
    ('Makanan', 'Makanan siap saji'),
    ('Minuman', 'Minuman dingin dan panas'),
    ('Snack', 'Makanan ringan'),
    ('Alat Tulis', 'Peralatan tulis menulis'),
    ('Kebutuhan RT', 'Kebutuhan rumah tangga');

INSERT INTO products (sku, name, category_id, price, stock, description) VALUES
    ('FD001', 'Nasi Goreng', 1, 15000, 50, 'Nasi goreng spesial'),
    ('FD002', 'Mie Goreng', 1, 12000, 40, 'Mie goreng spesial'),
    ('FD003', 'Nasi Uduk', 1, 10000, 30, 'Nasi uduk komplit'),
    ('BV001', 'Teh Botol', 2, 5000, 100, 'Teh botol sosro'),
    ('BV002', 'Kopi Susu', 2, 8000, 80, 'Kopi susu gula aren'),
    ('BV003', 'Es Jeruk', 2, 7000, 60, 'Es jeruk segar'),
    ('SN001', 'Chitato', 3, 10000, 3, 'Chitato rasa sapi panggang'),
    ('SN002', 'Tango', 3, 8000, 25, 'Tango wafer coklat'),
    ('ST001', 'Pulpen', 4, 3000, 200, 'Pulpen standard'),
    ('ST002', 'Buku Tulis', 4, 5000, 150, 'Buku tulis 50 lembar'),
    ('HH001', 'Sabun Cuci', 5, 12000, 2, 'Sabun cuci piring'),
    ('HH002', 'Tisu', 5, 6000, 4, 'Tisu wajah 200 lembar');

-- ============================================================
-- TOPIK B: MODUL INVENTORY & SUPPLIER
-- ============================================================

-- Batas minimum stok bervariasi per produk (default kolom = 5)
UPDATE products SET min_stock = 10 WHERE sku IN ('FD001', 'FD002', 'BV001', 'BV002');
UPDATE products SET min_stock = 20 WHERE sku IN ('ST001', 'ST002');
UPDATE products SET min_stock = 3  WHERE sku = 'HH001';

INSERT INTO suppliers (name, contact_person, phone, email, address) VALUES
    ('PT Sumber Pangan Jaya', 'Hendra Wijaya', '021-5550101', 'sales@sumberpangan.co.id', 'Jl. Raya Bogor KM 30, Jakarta Timur'),
    ('CV Berkah Minuman', 'Dewi Lestari', '0812-3456-7890', 'order@berkahminuman.id', 'Jl. Ahmad Yani No. 12, Bandung'),
    ('UD Sinar ATK', 'Agus Salim', '0813-9876-5432', '', 'Jl. Pasar Baru No. 5, Jakarta Pusat'),
    ('PT Rumah Tangga Sejahtera', 'Rina Marlina', '021-5550202', 'cs@rtsejahtera.co.id', 'Jl. Gatot Subroto No. 88, Tangerang');

-- Ledger stok awal: satu baris INITIAL per produk agar riwayat konsisten
-- dengan nilai stok saat ini (stock_before 0 -> stock_after = stok seed).
INSERT INTO stock_movements (product_id, movement_type, quantity_change, stock_before, stock_after, reference_type, reference_code, note, user_id)
SELECT id, 'IN', stock, 0, stock, 'INITIAL', 'SEED', 'Stok awal (seed data)', 1
FROM products WHERE stock > 0;

-- Contoh satu pembelian dari supplier (untuk demo riwayat pembelian):
-- 20 Tango @ Rp6.000 dari CV Berkah Minuman, stok 25 -> 45.
INSERT INTO purchases (purchase_code, supplier_id, user_id, total_cost, note) VALUES
    ('PO-20260701-0001', 2, 1, 120000, 'Restock snack awal bulan');

INSERT INTO purchase_details (purchase_id, product_id, product_name, unit_cost, quantity, subtotal)
SELECT (SELECT id FROM purchases WHERE purchase_code = 'PO-20260701-0001'), id, name, 6000, 20, 120000
FROM products WHERE sku = 'SN002';

INSERT INTO stock_movements (product_id, movement_type, quantity_change, stock_before, stock_after, reference_type, reference_code, note, user_id)
SELECT id, 'IN', 20, stock, stock + 20, 'PURCHASE', 'PO-20260701-0001', 'Restock snack awal bulan', 1
FROM products WHERE sku = 'SN002';

UPDATE products SET stock = stock + 20, updated_at = datetime('now') WHERE sku = 'SN002';
