# Penerapan OOP & Design Patterns — Mini POS System

## 1. Empat Pilar OOP

### Encapsulation

Semua model class menyembunyikan state di field `private` dengan prefix `_`,
diakses lewat getter/setter yang memvalidasi:

- `User` ([src/models/User.ts](../src/models/User.ts)) — `_password` tidak punya
  getter sama sekali; satu-satunya cara mengecek dari luar adalah
  `verifyPassword()`, dan mengganti lewat `changePassword()` yang memvalidasi
  password lama.
- `Product` — setter stok/harga menolak nilai negatif; mutasi stok hanya lewat
  `reduceStock()` / `addStock()`.
- `Transaction` — getter `items` mengembalikan **copy** array (`[...this._items]`)
  agar state internal tidak bisa dimutasi dari luar.

### Inheritance

- `BaseModel` (**abstract class**) → `User`, `Product`, `Category`, `Transaction`
  mewarisi `id` + kontrak `toString()`.
- `User` → `Admin`, `Cashier` mewarisi seluruh perilaku user, meng-override
  `getRole()` dan `hasAccess()`.
- `BaseRepository<T>` — generic abstract repository untuk operasi in-memory.

### Polymorphism

- **Override:** `Admin.hasAccess()` selalu `true`; `Cashier.hasAccess()` hanya
  fitur di `ALLOWED_FEATURES`. Kode pemanggil cukup memegang `User` tanpa tahu
  role konkretnya.
- **Interface polymorphism:** `TransactionService.checkout()` menerima parameter
  bertipe `PaymentStrategy` — perilaku pembayaran (Cash/QRIS/Transfer) berbeda,
  tetapi kode checkout SAMA untuk semuanya.

### Abstraction

- **1 abstract class:** `BaseModel` (juga `BaseRepository<T>`).
- **2+ interface:** `PaymentStrategy`, `Displayable`, plus kontrak DTO
  (`ProductDTO`, `TransactionDTO`, `UserDTO`, ...).
- Layer atas hanya tahu kontrak, tidak tahu implementasi: Controller hanya tahu
  `BrowserAPI`, Service hanya tahu Repository, Repository hanya tahu SQLite.

## 2. Design Patterns (4 pattern)

| Pattern | Lokasi | Alasan |
|---------|--------|--------|
| **Repository** | `ProductRepository`, `TransactionRepository`, `UserDbRepository`, `CategoryDbRepository` | Memisahkan business logic dari SQL. Service tidak tahu bentuk tabel; mengganti SQLite dengan DB lain hanya menyentuh layer ini. |
| **Strategy** | `PaymentStrategy` + `CashPayment` / `QRISPayment` / `TransferPayment` | Setiap metode pembayaran punya aturan berbeda (cash butuh validasi uang & kembalian, transfer butuh VA number). Menambah metode baru = tambah 1 class, tanpa mengubah `TransactionService`. (Open/Closed Principle) |
| **Factory** | `PaymentFactory.create(method, options)` | Client (endpoint `/api/transactions/process`) cukup mengirim string `"CASH"`; factory yang memutuskan concrete class mana yang dibuat + memvalidasi options-nya. |
| **Singleton** | `DatabaseConnection.getInstance()` | Koneksi SQLite harus satu untuk seluruh aplikasi (file lock + konsistensi transaksi `db.transaction()`). |

Pattern pendukung: **MVC** di frontend (View ↔ Controller per halaman) dan
**DTO** untuk serialisasi antar layer HTTP.

## 3. Layered Architecture

```
View (DOM) → Controller → BrowserAPI ──HTTP──> Express Route → Service → Repository → SQLite
```

Keuntungan yang dirasakan langsung di project ini:

1. **Validasi terpusat di Service** — frontend memvalidasi keranjang untuk UX,
   tetapi validasi FINAL (stok, uang cukup) ada di `TransactionService`, jadi
   tidak bisa dilewati.
2. **Atomicity** — `checkout()` membungkus insert transaksi + potong stok dalam
   satu `db.transaction()`; gagal satu langkah → rollback semua.
3. **Frontend/backend bisa diganti terpisah** — UI yang sama jalan di browser
   dan Electron karena hanya bergantung pada HTTP API.

## 4. Error Handling

Custom error class di [src/errors/AppError.ts](../src/errors/AppError.ts):

```
AppError (statusCode)
├── ValidationError (400)  → input user salah (stok kurang, uang kurang, ...)
├── NotFoundError  (404)   → entitas tidak ditemukan
└── DatabaseError  (500)   → kegagalan SQLite
```

- Setiap route Express dibungkus helper `handle()` yang menangkap error dan
  mengubahnya jadi JSON `{ success: false, error }` dengan status code yang tepat.
- Frontend menampilkan pesan error tersebut di alert box — **graceful**, tanpa crash.
- API eksternal juga graceful: `CurrencyService` meng-cache kurs 1 jam dan
  memakai cache lama saat API down; `QRCodeService` menampilkan placeholder
  "gunakan metode lain" jika QR API gagal.

## 5. Keamanan

- **Prepared statements** di semua query (better-sqlite3 `prepare().run/get/all`).
- Password disimpan sebagai **SHA-256 hash**, tidak pernah plain text.
- Output HTML user-generated di-escape (`escapeHtml`) untuk mencegah XSS.
- `strict: true` di tsconfig — seluruh project compile tanpa error.
