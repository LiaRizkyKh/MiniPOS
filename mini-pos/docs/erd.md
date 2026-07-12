# ERD — Mini POS System

Entity Relationship Diagram database SQLite (`pos.db`), sesuai `src/database/schema.sql`.

```mermaid
erDiagram
    USERS {
        INTEGER id PK
        TEXT username UK
        TEXT password "SHA-256 hash"
        TEXT full_name
        TEXT role "ADMIN | CASHIER"
        INTEGER is_active "1 = aktif (soft delete)"
        TEXT created_at
    }

    CATEGORIES {
        INTEGER id PK
        TEXT name
        TEXT description
        TEXT created_at
    }

    PRODUCTS {
        INTEGER id PK
        TEXT sku UK
        TEXT name
        INTEGER category_id FK
        REAL price "CHECK price > 0"
        INTEGER stock "CHECK stock >= 0"
        TEXT description
        INTEGER is_active
        TEXT created_at
        TEXT updated_at
    }

    TRANSACTIONS {
        INTEGER id PK
        TEXT transaction_code UK
        INTEGER user_id FK
        REAL total_amount
        TEXT payment_method "CASH | QRIS | TRANSFER"
        TEXT payment_status "PENDING | SUCCESS | FAILED"
        REAL cash_amount "nullable"
        REAL change_amount "nullable"
        TEXT transaction_date
    }

    TRANSACTION_DETAILS {
        INTEGER id PK
        INTEGER transaction_id FK
        INTEGER product_id FK
        TEXT product_name "snapshot nama saat transaksi"
        REAL product_price "snapshot harga saat transaksi"
        INTEGER quantity "CHECK quantity > 0"
        REAL subtotal
    }

    CATEGORIES ||--o{ PRODUCTS : "memiliki"
    USERS ||--o{ TRANSACTIONS : "melakukan"
    TRANSACTIONS ||--|{ TRANSACTION_DETAILS : "terdiri dari"
    PRODUCTS ||--o{ TRANSACTION_DETAILS : "tercatat di"
```

## Catatan Desain

- **Snapshot harga/nama produk** di `transaction_details` — jika harga produk
  berubah di masa depan, struk transaksi lama tetap akurat.
- **Soft delete user** (`is_active = 0`) — user lama tidak bisa login, tetapi
  foreign key `transactions.user_id` tetap valid untuk riwayat.
- **CHECK constraints** menjaga integritas: stok tidak boleh negatif, metode
  pembayaran dan status hanya boleh nilai yang dikenal.
- Semua query lewat **prepared statements** (better-sqlite3) — aman dari SQL injection.

## Topik B — Inventory & Supplier

Tambahan Topik B: kolom `products.min_stock` (batas minimum stok per produk,
`CHECK min_stock >= 0`, default 5) dan empat tabel baru — lihat detail lengkap
di [topik-b-inventory-supplier.md](topik-b-inventory-supplier.md).

```mermaid
erDiagram
    SUPPLIERS {
        INTEGER id PK
        TEXT name
        TEXT contact_person
        TEXT phone
        TEXT email
        TEXT address
        INTEGER is_active "1 = aktif (soft delete)"
        TEXT created_at
    }

    PURCHASES {
        INTEGER id PK
        TEXT purchase_code UK "PO-YYYYMMDD-XXXX"
        INTEGER supplier_id FK
        INTEGER user_id FK
        REAL total_cost
        TEXT note
        TEXT purchase_date
    }

    PURCHASE_DETAILS {
        INTEGER id PK
        INTEGER purchase_id FK
        INTEGER product_id FK
        TEXT product_name "snapshot saat pembelian"
        REAL unit_cost "snapshot harga beli"
        INTEGER quantity "CHECK quantity > 0"
        REAL subtotal
    }

    STOCK_MOVEMENTS {
        INTEGER id PK
        INTEGER product_id FK
        TEXT movement_type "IN | OUT | ADJUSTMENT"
        INTEGER quantity_change "signed, CHECK <> 0"
        INTEGER stock_before
        INTEGER stock_after
        TEXT reference_type "SALE | SALE_CANCEL | PURCHASE | ADJUSTMENT | INITIAL"
        TEXT reference_code
        TEXT note
        INTEGER user_id FK "nullable"
        TEXT created_at
    }

    SUPPLIERS ||--o{ PURCHASES : "memasok"
    USERS ||--o{ PURCHASES : "menerima"
    PURCHASES ||--|{ PURCHASE_DETAILS : "terdiri dari"
    PRODUCTS ||--o{ PURCHASE_DETAILS : "dibeli di"
    PRODUCTS ||--o{ STOCK_MOVEMENTS : "riwayat stoknya"
    USERS ||--o{ STOCK_MOVEMENTS : "dicatat oleh"
```

- `stock_movements` adalah **ledger append-only**: setiap perubahan stok
  (penjualan, pembatalan, pembelian, penyesuaian, stok awal) tercatat satu
  baris, atomik dalam `db.transaction()` yang sama dengan perubahan stoknya.
