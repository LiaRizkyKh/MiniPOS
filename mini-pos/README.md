# Mini POS System

Capstone mata kuliah **Pemrograman Berorientasi Objek** — aplikasi Point of Sale
sederhana dengan TypeScript, Express, SQLite (better-sqlite3), dan PicoCSS.
Bisa dijalankan di browser biasa maupun sebagai aplikasi Electron.

## Fitur

- **Login** — autentikasi username/password (SHA-256 hash), role ADMIN / CASHIER
- **Dashboard** — ringkasan revenue, jumlah transaksi, dan low stock alert (stok ≤ min. stok per produk)
- **Manajemen Produk** — CRUD produk dengan SKU, kategori, harga, stok, batas minimum stok
- **Manajemen Kategori** — CRUD kategori
- **Kasir / Transaksi** — keranjang → payment modal (Cash / QRIS / Transfer) → struk
  - QRIS: QR code di-generate dari API `api.qrserver.com`
  - Struk bisa menampilkan total dalam USD (kurs dari `open.er-api.com`, di-cache 1 jam)
- **Laporan Penjualan** — filter per tanggal, revenue per metode pembayaran, export CSV
- **Manajemen Pengguna** — CRUD user (khusus ADMIN, soft-delete)
- **Manajemen Supplier** (Topik B) — CRUD pemasok barang (soft-delete)
- **Inventori** (Topik B) — penerimaan stok dari supplier (kode `PO-...`),
  penyesuaian stok (stock opname), daftar "perlu restock", dan riwayat
  pergerakan stok (ledger IN/OUT/ADJUSTMENT) — semua perubahan stok tercatat
  atomik lewat database transaction

## Setup

```bash
npm install
npm run dev:server   # build + jalankan server di http://localhost:3000
```

Buka `http://localhost:3000` di browser. Untuk mode Electron:

```bash
npm run electron:dev
```

Database `pos.db` dibuat otomatis (schema + seed) saat pertama kali server dijalankan.
Hapus file `pos.db` untuk reset data.

### Akun Demo

| Username | Password   | Role    |
|----------|-----------|---------|
| admin    | admin123  | ADMIN   |
| kasir01  | kasir123  | CASHIER |
| kasir02  | kasir123  | CASHIER |

## Arsitektur

Layered architecture — setiap layer hanya bicara dengan layer di bawahnya:

```
Browser (View ↔ Controller) → BrowserAPI (HTTP fetch)
    → Express Router (server.ts)
        → Service (business logic + validasi)
            → Repository (prepared statements)
                → SQLite (pos.db)
```

- Frontend di-bundle esbuild menjadi `dist/renderer.bundle.js`, disajikan Express.
- Frontend hanya mengenal **DTO** (plain JSON), tidak pernah menyentuh database.

## Dokumentasi Lanjutan

- [Class Diagram](docs/class-diagram.md)
- [ERD](docs/erd.md)
- [Penjelasan OOP & Design Patterns](docs/oop-design-patterns.md)
- [Topik B: Modul Inventory & Supplier](docs/topik-b-inventory-supplier.md)

## Struktur Project

```
mini-pos/
├── src/
│   ├── models/        # Domain model (BaseModel, User/Admin/Cashier, Product, ...)
│   ├── interfaces/    # PaymentStrategy, Displayable
│   ├── strategies/    # CashPayment, QRISPayment, TransferPayment + PaymentFactory
│   ├── repositories/  # Akses DB (prepared statements)
│   ├── services/      # Business logic (Transaction, Product, Auth, User, ...)
│   ├── controllers/   # Frontend controllers (per halaman)
│   ├── views/         # Frontend views (DOM manipulation, PaymentModal, ReceiptView)
│   ├── reports/       # SalesReport, ProductAnalytics
│   ├── database/      # connection (Singleton), schema.sql, seed.sql
│   ├── errors/        # AppError, ValidationError, NotFoundError, DatabaseError
│   ├── types/         # DTO
│   ├── utils/         # BrowserAPI, session, mappers
│   ├── server.ts      # Express API + static hosting
│   └── renderer.ts    # Frontend bootstrap (navigasi + login gate)
├── public/            # index.html + pages/*.html + styles
└── electron/          # Electron main & preload
```
