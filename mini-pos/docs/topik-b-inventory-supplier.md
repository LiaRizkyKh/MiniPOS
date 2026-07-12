# Topik B — Modul Inventory & Supplier (Manajemen Stok Lanjutan)

Dokumentasi pengembangan Mini POS untuk **Topik B: Modul Inventory & Supplier**.

## 1. Latar Belakang

Mini POS dasar hanya mencatat stok sebagai satu angka di tabel `products`.
Akibatnya:

- Tidak ada catatan **dari mana stok bertambah** (siapa suppliernya, berapa harga belinya).
- Tidak ada **jejak audit** perubahan stok — kalau angka stok "aneh", tidak bisa
  ditelusuri apakah karena penjualan, penerimaan barang, atau salah input.
- Ambang "low stock" di-hardcode 5 untuk semua produk, padahal kebutuhan tiap
  produk berbeda (pulpen wajar stok 200, sabun cuci cukup 10).

Modul ini menambahkan **manajemen supplier**, **penerimaan stok (pembelian)**,
**penyesuaian stok (stock opname)**, dan **buku besar pergerakan stok
(stock movements ledger)** — dengan jaminan **atomik**: setiap perubahan stok
dan pencatatan ledger-nya terjadi dalam satu database transaction.

## 2. Fitur yang Ditambahkan

| Fitur | Halaman | Keterangan |
|---|---|---|
| CRUD Supplier | Supplier | Nama, kontak person, telepon, email, alamat. Hapus = soft delete (riwayat pembelian tetap valid). |
| Penerimaan stok / pembelian | Inventori | Pilih supplier + daftar item (produk, qty, harga beli) → stok bertambah + tercatat di `purchases`, `purchase_details`, dan `stock_movements`. Kode otomatis `PO-YYYYMMDD-XXXX`. |
| Penyesuaian stok (stock opname) | Inventori | Set stok ke hasil hitung fisik dengan alasan wajib; selisih tercatat sebagai `ADJUSTMENT`. |
| Ledger pergerakan stok | Inventori | Riwayat semua perubahan stok (filter per produk / tipe IN-OUT-ADJUSTMENT), lengkap dengan stok sebelum → sesudah, referensi, dan user pelaku. |
| Batas minimum stok per produk | Produk | Kolom baru `products.min_stock`. Low stock kini berarti `stock <= min_stock` (menggantikan ambang hardcoded 5) — dipakai dashboard & daftar "Perlu Restock". |
| Tombol Restock cepat | Inventori | Dari daftar "Perlu Restock" langsung membuka form pembelian dengan produk terpilih (anti-duplikat: klik dua kali tidak menambah baris ganda). |
| B.6 Stock Valuation Report | Inventori | Total nilai inventory Σ (stok × harga) produk aktif + rincian per kategori. Dihitung murni dengan collection operations (`filter` / `reduce` / `Map`) di `InventoryService.getStockValuation()` — tanpa loop manual. |

Integrasi dengan fitur lama (semua otomatis tercatat di ledger):

- **Penjualan (checkout)** → movement `OUT` / `SALE` dengan kode transaksi.
- **Pembatalan transaksi** → movement `IN` / `SALE_CANCEL`.
- **Produk baru dengan stok awal** → movement `IN` / `INITIAL`.
- **Edit stok lewat form produk** → movement `ADJUSTMENT`.

## 3. Desain Database

`schema.sql` lama **tidak diubah** — semua DDL Topik B ditambahkan di baris
paling bawah (`ALTER TABLE` + `CREATE TABLE`). Untuk `pos.db` yang sudah ada,
`DatabaseConnection.migrateInventory()` menjalankan migrasi idempotent yang
sama secara otomatis saat server start (data lama tidak tersentuh).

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
        REAL total_cost "CHECK >= 0"
        TEXT note
        TEXT purchase_date
    }

    PURCHASE_DETAILS {
        INTEGER id PK
        INTEGER purchase_id FK
        INTEGER product_id FK
        TEXT product_name "snapshot nama saat pembelian"
        REAL unit_cost "snapshot harga beli"
        INTEGER quantity "CHECK > 0"
        REAL subtotal
    }

    STOCK_MOVEMENTS {
        INTEGER id PK
        INTEGER product_id FK
        TEXT movement_type "IN | OUT | ADJUSTMENT"
        INTEGER quantity_change "signed: + masuk, - keluar, CHECK <> 0"
        INTEGER stock_before "CHECK >= 0"
        INTEGER stock_after "CHECK >= 0"
        TEXT reference_type "SALE | SALE_CANCEL | PURCHASE | ADJUSTMENT | INITIAL"
        TEXT reference_code "kode transaksi / kode PO"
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

Plus satu kolom baru: `products.min_stock INTEGER NOT NULL DEFAULT 5 CHECK(min_stock >= 0)`.

### Catatan desain

- **Ledger append-only** — `stock_movements` tidak pernah di-update/delete;
  riwayat stok tidak boleh diubah setelah tercatat. Konsistensi dijaga
  constraint aplikasi (`stock_before + quantity_change = stock_after`,
  divalidasi di model `StockMovement`).
- **Snapshot** `product_name` & `unit_cost` di `purchase_details` — pola sama
  dengan `transaction_details`: riwayat tetap akurat walau produk berubah.
- **Soft delete supplier** — foreign key `purchases.supplier_id` tetap valid.
- **`user_id` di movement nullable** — baris migrasi/seed tidak punya pelaku.

## 4. Atomicity (Database Transaction)

Setiap alur yang mengubah stok dibungkus **satu** `db.transaction()`
(better-sqlite3) — kalau satu langkah gagal, semuanya rollback:

| Alur | Lokasi | Isi transaksi |
|---|---|---|
| Checkout penjualan | `TransactionService.checkout` | insert `transactions` + `transaction_details` → kurangi stok → insert movement `OUT/SALE` per item |
| Pembatalan transaksi | `TransactionService.cancelTransaction` | kembalikan stok → insert movement `IN/SALE_CANCEL` → update status |
| Penerimaan stok | `InventoryService.receiveStock` | insert `purchases` + `purchase_details` → tambah stok → insert movement `IN/PURCHASE` per item |
| Penyesuaian stok | `InventoryService.adjustStock` | ubah stok → insert movement `ADJUSTMENT` |
| Produk baru / edit stok | `ProductService.createProduct` / `updateProduct` | insert/update produk → insert movement `INITIAL` / `ADJUSTMENT` |

`ProductRepository.updateStock()` kini mengembalikan `{ stockBefore, stockAfter }`
sehingga Service bisa mencatat ledger tanpa query ulang — dan tetap Service
yang memutuskan kapan movement dicatat (business logic di Service, bukan
Repository).

## 5. Arsitektur & File Baru

Mengikuti layer yang sama: `View ↔ Controller → BrowserAPI → Express Router →
Service → Repository → SQLite`.

```
src/
├── models/        Supplier.ts, Purchase.ts, StockMovement.ts   (+ Product.ts: min_stock)
├── repositories/  SupplierRepository.ts, PurchaseRepository.ts,
│                  StockMovementRepository.ts                    (+ ProductRepository.ts)
├── services/      SupplierService.ts, InventoryService.ts       (+ Transaction/ProductService)
├── controllers/   SupplierController.ts, InventoryController.ts
├── views/         SupplierView.ts, InventoryView.ts             (+ ProductView.ts)
├── types/dto.ts   SupplierDTO, PurchaseDTO, PurchaseItemDTO, StockMovementDTO
└── database/      schema.sql & seed.sql (append di bawah), connection.ts (migrasi)
public/pages/      suppliers.html, inventory.html                (+ products.html)
```

## 6. API Endpoint Baru

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/suppliers` | Daftar supplier aktif |
| POST | `/api/suppliers` | Tambah supplier `{ name, phone, contactPerson?, email?, address? }` |
| PUT | `/api/suppliers/:id` | Update supplier |
| DELETE | `/api/suppliers/:id` | Soft delete supplier |
| GET | `/api/purchases` | Riwayat pembelian (dengan nama supplier & detail item) |
| POST | `/api/purchases` | Penerimaan stok `{ userId, supplierId, items: [{ productId, quantity, unitCost }], note? }` |
| GET | `/api/stock-movements?productId=&type=&limit=` | Ledger pergerakan stok (default 100 terbaru) |
| POST | `/api/inventory/adjust` | Penyesuaian stok `{ userId, productId, newStock, note }` |
| GET | `/api/inventory/low-stock` | Produk dengan `stock <= min_stock` |
| GET | `/api/inventory/valuation` | B.6 Stock Valuation Report (total + breakdown per kategori) |

Semua response memakai amplop `{ success, data?, error? }`; error Service
(`ValidationError` 400, `NotFoundError` 404) otomatis jadi pesan alert di View
lewat helper `handle()` yang sama.

## 7. Cara Menjalankan

```bash
npm run dev:server     # build + server di http://localhost:3000
```

- **Database lama** (`pos.db` sudah ada): migrasi otomatis berjalan saat start —
  kolom `min_stock`, 4 tabel baru, seed 4 supplier, dan baris ledger `INITIAL`
  per produk. Data lama tidak berubah.
- **Database baru** (hapus `pos.db`): schema + seed lengkap, termasuk contoh
  pembelian `PO-20260701-0001` (20 Tango dari CV Berkah Minuman).

Menu sidebar baru: **Supplier** dan **Inventori** (semua role).

## 8. Skenario Pengujian (sudah diverifikasi)

1. **Migrasi DB lama** → server start: kolom + tabel dibuat, data lama utuh. ✅
2. **Seed DB baru** → 4 supplier, 12 movement `INITIAL`, 1 pembelian contoh. ✅
3. **POST /api/purchases** (2 item) → stok bertambah, 2 movement `IN/PURCHASE`
   dengan kode PO yang sama. ✅
4. **Checkout kasir** → movement `OUT/SALE` dengan kode transaksi & nama kasir. ✅
5. **Penyesuaian stok** (4 → 2, "barang rusak") → movement `ADJUSTMENT` −2. ✅
6. **Rollback**: pembelian berisi produk tak dikenal → error 404, TIDAK ada
   purchase/movement/perubahan stok yang tersimpan. ✅
7. **Validasi**: email supplier salah format → 400; alasan penyesuaian kosong
   → 400; stok baru sama dengan stok lama → 400. ✅
8. **Produk baru dengan stok awal** → movement `IN/INITIAL`; edit stok via
   form produk → movement `ADJUSTMENT`. ✅
9. **B.6 Stock Valuation** → hasil `InventoryService.getStockValuation()`
   dibandingkan dengan agregasi SQL langsung
   (`SELECT SUM(stock*price) ... WHERE is_active = 1 GROUP BY category_id`) —
   total dan breakdown per kategori identik. ✅

## 9. Konsep OOP yang Dipakai

- **Encapsulation** — model `Supplier`, `Purchase`, `StockMovement` memakai
  private field + getter/setter tervalidasi; `StockMovement` immutable
  (ledger tanpa setter) dan memvalidasi konsistensi `before + change = after`
  di constructor.
- **Inheritance** — semua model extends `BaseModel` (id, createdAt, toString).
- **Separation of Concerns** — business logic (validasi, kode PO, transaksi
  atomik) di `InventoryService`/`SupplierService`; Repository hanya
  prepared statements; View hanya DOM; frontend hanya mengenal DTO.
- **Dependency Injection** — service menerima repository lewat constructor
  (`new InventoryService(productRepo, supplierRepo, purchaseRepo, movementRepo)`),
  wiring terpusat di `server.ts`.
- **Singleton** — `DatabaseConnection` tetap satu-satunya pintu ke SQLite,
  kini juga bertanggung jawab atas migrasi idempotent.
