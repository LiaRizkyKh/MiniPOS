# Class Diagram — Mini POS System

Diagram class utama (domain model, strategy, repository, service).
Render dengan Mermaid (GitHub / VS Code preview).

```mermaid
classDiagram
    direction TB

    %% ===== MODELS =====
    class BaseModel {
        <<abstract>>
        -_id: number
        -_createdAt: Date
        +id: number
        +toString() string
    }

    class User {
        -_username: string
        -_password: string
        -_fullName: string
        -_isActive: boolean
        +verifyPassword(input) boolean
        +changePassword(old, new) void
        +deactive() void
        +getRole() string
        +hasAccess(feature) boolean
    }

    class Admin {
        +getRole() string
        +hasAccess(feature) boolean
    }

    class Cashier {
        -ALLOWED_FEATURES: string[]$
        +getRole() string
        +hasAccess(feature) boolean
    }

    class Category {
        -_name: string
        -_description: string
    }

    class Product {
        -_sku: string
        -_name: string
        -_price: number
        -_stock: number
        -_categoryId: number
        +isLowStock: boolean
        +reduceStock(qty) void
        +addStock(qty) void
    }

    class Transaction {
        -_code: string
        -_userId: number
        -_items: TransactionDetail[]
        -_totalAmount: number
        -_paymentMethod: string
        -_status: string
        -_transactionDate: Date
    }

    BaseModel <|-- User
    BaseModel <|-- Category
    BaseModel <|-- Product
    BaseModel <|-- Transaction
    User <|-- Admin
    User <|-- Cashier
    Transaction "1" o-- "many" TransactionDetail
    Category "1" <-- "many" Product : categoryId

    %% ===== STRATEGY PATTERN =====
    class PaymentStrategy {
        <<interface>>
        +methodName: string
        +processPayment(amount) PaymentResult
        +validatePayment(amount) boolean
    }

    class CashPayment {
        -cashReceived: number
        +processPayment(amount) PaymentResult
    }
    class QRISPayment {
        +processPayment(amount) PaymentResult
    }
    class TransferPayment {
        -bankName: string
        +processPayment(amount) PaymentResult
    }
    class PaymentFactory {
        +create(method, options)$ PaymentStrategy
        +getAvailableMethods()$ string[]
    }

    PaymentStrategy <|.. CashPayment
    PaymentStrategy <|.. QRISPayment
    PaymentStrategy <|.. TransferPayment
    PaymentFactory ..> PaymentStrategy : creates

    %% ===== BACKEND LAYERS =====
    class DatabaseConnection {
        <<Singleton>>
        -instance: Database$
        +getInstance()$ Database
        +initialize(path)$ Database
    }

    class TransactionRepository {
        +create(...) Transaction
        +findById(id) Transaction
        +findAll() Transaction[]
        +findByDateRange(start, end) Transaction[]
        +updateStatus(id, status) Transaction
    }

    class ProductRepository {
        +findAll() Product[]
        +findById(id) Product
        +updateStock(id, delta) void
    }

    class UserDbRepository {
        +findAll() User[]
        +findByUsername(name) User
        +create(...) User
        +update(id, fields) User
        +deactivate(id) void
    }

    class TransactionService {
        +checkout(userId, items, strategy) Transaction
        +cancelTransaction(id) Transaction
        +getByDateRange(start, end) Transaction[]
        +generateReceipt(trx) string
    }

    class AuthService {
        +login(username, password) User
        +logout() void
        +hashPassword(plain) string
    }

    class UserService {
        +getAllUsers() User[]
        +createUser(data) User
        +updateUser(id, data) User
        +deleteUser(id) void
    }

    class SalesReport {
        -transactions: Transaction[]
        +totalRevenue() number
        +revenueByPaymentMethod() Map
        +topSellingProducts(n) array
        +exportToCSV() string
    }

    TransactionService --> TransactionRepository
    TransactionService --> ProductRepository
    TransactionService ..> PaymentStrategy : uses
    UserService --> UserDbRepository
    TransactionRepository --> DatabaseConnection
    ProductRepository --> DatabaseConnection
    UserDbRepository --> DatabaseConnection
    AuthService --> DatabaseConnection
    SalesReport ..> Transaction
```

## Frontend (MVC di browser)

```mermaid
classDiagram
    direction LR

    class BrowserAPI {
        +productGetAll() Promise
        +transactionProcess(data) Promise
        +transactionGetByDateRange(s, e) Promise
        +authLogin(u, p) Promise
        +userGetAll() Promise
    }

    class TransactionController {
        -cart: CartItemVM[]
        +handleCheckout() void
    }
    class ReportController {
        +handleFilter(start, end) void
        +handleExport() void
    }
    class UserController
    class TransactionView
    class PaymentModal {
        +show(total, onConfirm) void
        +close() void
    }
    class ReceiptView {
        +show(transaction) void
    }
    class ReportView {
        +renderReport(transactions) void
    }
    class QRCodeService {
        +generateQR(code, amount) Promise
        +renderQR(container, code, amount) Promise
    }
    class CurrencyService {
        -cachedRate
        +getUSDRate() Promise
        +convertToUSD(idr) Promise
    }

    TransactionController --> TransactionView
    TransactionController --> PaymentModal
    TransactionController --> ReceiptView
    TransactionController --> BrowserAPI
    ReportController --> ReportView
    ReportController --> BrowserAPI
    UserController --> BrowserAPI
    PaymentModal --> QRCodeService
    ReceiptView ..> CurrencyService
```
