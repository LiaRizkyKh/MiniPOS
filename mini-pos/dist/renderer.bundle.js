"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // src/utils/BrowserAPI.ts
  var BrowserAPI;
  var init_BrowserAPI = __esm({
    "src/utils/BrowserAPI.ts"() {
      "use strict";
      BrowserAPI = class {
        async fetchApi(endpoint, options = {}) {
          try {
            const response = await fetch(`/api${endpoint}`, {
              ...options,
              headers: {
                "Content-Type": "application/json",
                ...options.headers
              }
            });
            return await response.json();
          } catch (error) {
            console.error(`Gagal menghubungkan ke server ${endpoint}:`, error);
            return { success: false, error: "Komputer Putus Koneksi Server." };
          }
        }
        // ==================== PRODUCTS ====================
        productGetAll(search = "", categoryId = 0) {
          const params = new URLSearchParams();
          if (search) params.set("search", search);
          if (categoryId > 0) params.set("categoryId", String(categoryId));
          const query = params.toString();
          return this.fetchApi(`/products${query ? `?${query}` : ""}`);
        }
        productCreate(data) {
          return this.fetchApi("/products", {
            method: "POST",
            body: JSON.stringify(data)
          });
        }
        productUpdate(id, data) {
          return this.fetchApi(`/products/${id}`, {
            method: "PUT",
            body: JSON.stringify(data)
          });
        }
        productDelete(id) {
          return this.fetchApi(`/products/${id}`, { method: "DELETE" });
        }
        // ==================== CATEGORIES ====================
        categoryGetAll() {
          return this.fetchApi("/categories");
        }
        categoryCreate(data) {
          return this.fetchApi("/categories", {
            method: "POST",
            body: JSON.stringify(data)
          });
        }
        categoryUpdate(id, data) {
          return this.fetchApi(`/categories/${id}`, {
            method: "PUT",
            body: JSON.stringify(data)
          });
        }
        categoryDelete(id) {
          return this.fetchApi(`/categories/${id}`, { method: "DELETE" });
        }
        // ==================== TRANSACTIONS ====================
        transactionProcess(data) {
          return this.fetchApi("/transactions/process", {
            method: "POST",
            body: JSON.stringify(data)
          });
        }
        transactionGetAll() {
          return this.fetchApi("/transactions");
        }
        transactionGetByDateRange(start, end) {
          const params = new URLSearchParams({ start, end });
          return this.fetchApi(`/transactions/range?${params.toString()}`);
        }
        // ==================== AUTH ====================
        authLogin(username, password) {
          return this.fetchApi("/auth/login", {
            method: "POST",
            body: JSON.stringify({ username, password })
          });
        }
        // ==================== USERS (admin only) ====================
        userGetAll() {
          return this.fetchApi("/users");
        }
        userCreate(data) {
          return this.fetchApi("/users", {
            method: "POST",
            body: JSON.stringify(data)
          });
        }
        userUpdate(id, data) {
          return this.fetchApi(`/users/${id}`, {
            method: "PUT",
            body: JSON.stringify(data)
          });
        }
        userDelete(id) {
          return this.fetchApi(`/users/${id}`, { method: "DELETE" });
        }
        // ==================== REPORTS ====================
        reportSummary() {
          return this.fetchApi("/reports/summary");
        }
        // ==================== TOPIK B: SUPPLIERS ====================
        supplierGetAll() {
          return this.fetchApi("/suppliers");
        }
        supplierCreate(data) {
          return this.fetchApi("/suppliers", {
            method: "POST",
            body: JSON.stringify(data)
          });
        }
        supplierUpdate(id, data) {
          return this.fetchApi(`/suppliers/${id}`, {
            method: "PUT",
            body: JSON.stringify(data)
          });
        }
        supplierDelete(id) {
          return this.fetchApi(`/suppliers/${id}`, { method: "DELETE" });
        }
        // ==================== TOPIK B: INVENTORY ====================
        purchaseGetAll() {
          return this.fetchApi("/purchases");
        }
        purchaseCreate(data) {
          return this.fetchApi("/purchases", {
            method: "POST",
            body: JSON.stringify(data)
          });
        }
        stockMovementGetAll(filter = {}) {
          const params = new URLSearchParams();
          if (filter.productId && filter.productId > 0) params.set("productId", String(filter.productId));
          if (filter.type) params.set("type", filter.type);
          if (filter.limit && filter.limit > 0) params.set("limit", String(filter.limit));
          const query = params.toString();
          return this.fetchApi(`/stock-movements${query ? `?${query}` : ""}`);
        }
        inventoryAdjust(data) {
          return this.fetchApi("/inventory/adjust", {
            method: "POST",
            body: JSON.stringify(data)
          });
        }
        inventoryLowStock() {
          return this.fetchApi("/inventory/low-stock");
        }
        inventoryValuation() {
          return this.fetchApi("/inventory/valuation");
        }
      };
    }
  });

  // src/views/ProductView.ts
  var ProductView;
  var init_ProductView = __esm({
    "src/views/ProductView.ts"() {
      "use strict";
      ProductView = class {
        tableBody;
        form;
        searchInput;
        categorySelect;
        categoryFilter;
        messageDiv;
        // Elemen dialog edit (popup modal)
        editDialog;
        editForm;
        editCategorySelect;
        editMessageDiv;
        // Simpan hasil render terakhir supaya tombol Edit bisa mengisi form
        lastProducts = [];
        // Callback functions — diberikan oleh Controller
        onSave;
        onUpdate;
        onDelete;
        onSearch;
        onFilterCategory;
        constructor(onSave, onUpdate, onDelete, onSearch, onFilterCategory = () => {
        }) {
          this.onSave = onSave;
          this.onUpdate = onUpdate;
          this.onDelete = onDelete;
          this.onSearch = onSearch;
          this.onFilterCategory = onFilterCategory;
          this.tableBody = document.querySelector("#product-table-body");
          this.form = document.querySelector("#product-form");
          this.searchInput = document.querySelector("#product-search");
          this.categorySelect = document.querySelector("#category-select");
          this.categoryFilter = document.querySelector("#product-category-filter");
          this.messageDiv = document.querySelector("#product-message");
          this.editDialog = document.querySelector("#product-edit-dialog");
          this.editForm = document.querySelector("#product-edit-form");
          this.editCategorySelect = document.querySelector("#edit-category-select");
          this.editMessageDiv = document.querySelector("#product-edit-message");
          this.form.addEventListener("submit", (e) => this.handleSubmit(e));
          this.searchInput.addEventListener("input", () => {
            this.onSearch(this.searchInput.value);
          });
          this.categoryFilter?.addEventListener("change", () => {
            this.onFilterCategory(Number(this.categoryFilter.value) || 0);
          });
          this.editForm.addEventListener("submit", (e) => this.handleEditSubmit(e));
          document.querySelector("#btn-edit-cancel").addEventListener("click", () => {
            this.closeEditDialog();
          });
        }
        /**
         * Render daftar produk ke tabel.
         * Data berupa DTO (plain JSON dari API), bukan class Model.
         */
        renderProducts(products) {
          this.lastProducts = products;
          if (products.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center;">
                        Tidak ada produk ditemukan
                    </td>
                </tr>
            `;
            return;
          }
          this.tableBody.innerHTML = products.map((p) => `
            <tr data-product-id="${p.id}">
                <td><code>${this.escapeHtml(p.sku)}</code></td>
                <td>${this.escapeHtml(p.name)}</td>
                <td>${p.categoryName ? this.escapeHtml(p.categoryName) : `#${p.categoryId}`}</td>
                <td>Rp ${p.price.toLocaleString("id-ID")}</td>
                <td>
                    ${p.stock}
                    ${p.isLowStock ? "<mark>LOW</mark>" : ""}
                </td>
                <td>${p.minStock}</td>
                <td>
                    <div class="grid" style="gap: 0.5rem;">
                        <button class="btn-edit outline" data-id="${p.id}">
                            Edit
                        </button>
                        <button class="btn-delete outline secondary" data-id="${p.id}">
                            Hapus
                        </button>
                    </div>
                </td>
            </tr>
        `).join("");
          this.bindRowEvents();
        }
        /**
         * Render options kategori di dropdown form dan dropdown filter.
         */
        renderCategories(categories) {
          const options = categories.map(
            (c) => `<option value="${c.id}">${this.escapeHtml(c.name)}</option>`
          ).join("");
          this.categorySelect.innerHTML = '<option value="">-- Pilih Kategori --</option>' + options;
          this.editCategorySelect.innerHTML = '<option value="">-- Pilih Kategori --</option>' + options;
          if (this.categoryFilter) {
            this.categoryFilter.innerHTML = '<option value="">Semua Kategori</option>' + options;
          }
        }
        // ==================== EDIT DIALOG ====================
        /**
         * Buka popup edit dan isi form dengan data produk.
         */
        openEditDialog(product) {
          const el = this.editForm.elements;
          el.namedItem("id").value = String(product.id);
          el.namedItem("sku").value = product.sku;
          el.namedItem("name").value = product.name;
          el.namedItem("categoryId").value = String(product.categoryId);
          el.namedItem("price").value = String(product.price);
          el.namedItem("stock").value = String(product.stock);
          el.namedItem("minStock").value = String(product.minStock);
          el.namedItem("description").value = product.description;
          this.editMessageDiv.style.display = "none";
          this.editDialog.showModal();
        }
        /**
         * Tutup popup edit (dipanggil saat Batal atau setelah Simpan sukses).
         */
        closeEditDialog() {
          this.editDialog.close();
        }
        /**
         * Pesan error di DALAM dialog (mis. validasi backend gagal),
         * supaya user bisa langsung koreksi tanpa dialog tertutup.
         */
        showEditError(message) {
          this.editMessageDiv.textContent = message;
          this.editMessageDiv.style.display = "block";
          this.editMessageDiv.style.color = "var(--pico-color-red-500, red)";
        }
        /**
         * Highlight baris produk (animasi saat baru ditambahkan).
         */
        highlightRow(productId) {
          const row = this.tableBody.querySelector(`tr[data-product-id="${productId}"]`);
          row?.classList.add("row-highlight");
        }
        /**
         * Tampilkan pesan success.
         */
        showSuccess(message) {
          this.messageDiv.textContent = message;
          this.messageDiv.style.display = "block";
          this.messageDiv.className = "";
          this.messageDiv.setAttribute("role", "alert");
          setTimeout(() => {
            this.messageDiv.style.display = "none";
          }, 3e3);
        }
        /**
         * Tampilkan pesan error.
         */
        showError(message) {
          this.messageDiv.textContent = message;
          this.messageDiv.style.display = "block";
          this.messageDiv.style.color = "var(--pico-color-red-500, red)";
          setTimeout(() => {
            this.messageDiv.style.display = "none";
            this.messageDiv.style.color = "";
          }, 5e3);
        }
        /**
         * Reset form setelah submit.
         */
        resetForm() {
          this.form.reset();
        }
        // ==================== PRIVATE METHODS ====================
        handleSubmit(e) {
          e.preventDefault();
          const formData = new FormData(this.form);
          this.onSave({
            sku: formData.get("sku"),
            name: formData.get("name"),
            categoryId: Number(formData.get("categoryId")),
            price: Number(formData.get("price")),
            stock: Number(formData.get("stock")),
            minStock: Number(formData.get("minStock")),
            description: formData.get("description") ?? ""
          });
        }
        bindRowEvents() {
          this.tableBody.querySelectorAll(".btn-delete").forEach((btn) => {
            btn.addEventListener("click", (e) => {
              const id = Number(e.currentTarget.dataset.id);
              if (confirm("Yakin hapus produk ini?")) {
                this.onDelete(id);
              }
            });
          });
          this.tableBody.querySelectorAll(".btn-edit").forEach((btn) => {
            btn.addEventListener("click", (e) => {
              const id = Number(e.currentTarget.dataset.id);
              const product = this.lastProducts.find((p) => p.id === id);
              if (product) {
                this.openEditDialog(product);
              }
            });
          });
        }
        handleEditSubmit(e) {
          e.preventDefault();
          const formData = new FormData(this.editForm);
          this.onUpdate(Number(formData.get("id")), {
            name: formData.get("name"),
            categoryId: Number(formData.get("categoryId")),
            price: Number(formData.get("price")),
            stock: Number(formData.get("stock")),
            minStock: Number(formData.get("minStock")),
            description: formData.get("description") ?? ""
          });
        }
        /**
         * Escape HTML untuk mencegah XSS.
         */
        escapeHtml(text) {
          const div = document.createElement("div");
          div.textContent = text;
          return div.innerHTML;
        }
      };
    }
  });

  // src/utils/session.ts
  function setCurrentUser(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }
  function getCurrentUser() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  function clearCurrentUser() {
    localStorage.removeItem(SESSION_KEY);
  }
  var SESSION_KEY;
  var init_session = __esm({
    "src/utils/session.ts"() {
      "use strict";
      SESSION_KEY = "mini-pos-user";
    }
  });

  // src/controllers/ProductController.ts
  var ProductController;
  var init_ProductController = __esm({
    "src/controllers/ProductController.ts"() {
      "use strict";
      init_ProductView();
      init_session();
      ProductController = class {
        view;
        api;
        // State filter gabungan: keyword + kategori
        keyword = "";
        categoryId = 0;
        constructor(api) {
          this.api = api;
          this.view = new ProductView(
            (data) => this.handleSave(data),
            (id, data) => this.handleUpdate(id, data),
            (id) => this.handleDelete(id),
            (keyword) => {
              this.keyword = keyword;
              this.loadProducts();
            },
            (categoryId) => {
              this.categoryId = categoryId;
              this.loadProducts();
            }
          );
          this.loadCategories();
          this.loadProducts();
        }
        async handleSave(data) {
          const result = await this.api.productCreate({ ...data, userId: getCurrentUser()?.id });
          if (result.success && result.data) {
            this.view.showSuccess(`Produk "${result.data.name}" disimpan ke Server!`);
            this.view.resetForm();
            await this.loadProducts();
            this.view.highlightRow(result.data.id);
          } else {
            this.view.showError(result.error ?? "Peladen merespon gagal tanpa pesan.");
          }
        }
        async handleUpdate(id, data) {
          const result = await this.api.productUpdate(id, { ...data, userId: getCurrentUser()?.id });
          if (result.success && result.data) {
            this.view.closeEditDialog();
            this.view.showSuccess(`Produk "${result.data.name}" diperbarui.`);
            await this.loadProducts();
            this.view.highlightRow(id);
          } else {
            this.view.showEditError(result.error ?? "Gagal memperbarui produk.");
          }
        }
        async handleDelete(id) {
          const result = await this.api.productDelete(id);
          if (result.success) {
            this.view.showSuccess(`Produk #${id} dihapus dari Server.`);
            await this.loadProducts();
          } else {
            this.view.showError(result.error ?? "Gagal menghapus produk.");
          }
        }
        async loadProducts() {
          const result = await this.api.productGetAll(this.keyword, this.categoryId);
          if (result.success && result.data) {
            this.view.renderProducts(result.data);
          } else {
            this.view.showError(result.error ?? "Gagal memuat produk.");
          }
        }
        async loadCategories() {
          const result = await this.api.categoryGetAll();
          if (result.success && result.data) {
            this.view.renderCategories(result.data);
          }
        }
      };
    }
  });

  // src/views/DashboardView.ts
  var DashboardView;
  var init_DashboardView = __esm({
    "src/views/DashboardView.ts"() {
      "use strict";
      DashboardView = class {
        renderMetrics(data) {
          const revenueEl = document.querySelector("#today-revenue");
          const trxEl = document.querySelector("#today-trx");
          const lowStockEl = document.querySelector("#low-stock-count");
          if (revenueEl) {
            revenueEl.textContent = `Rp ${data.revenue.toLocaleString("id-ID")}`;
          }
          if (trxEl) {
            trxEl.textContent = String(data.trxCount);
          }
          if (lowStockEl) {
            lowStockEl.textContent = String(data.lowStockCount);
          }
        }
        renderLowStockTable(products) {
          const tableBody = document.querySelector("#low-stock-table");
          if (!tableBody) return;
          if (products.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="3" style="text-align: center;">
                        Semua stok aman
                    </td>
                </tr>
            `;
            return;
          }
          tableBody.innerHTML = products.map((p) => `
            <tr>
                <td><code>${p.sku}</code></td>
                <td>${p.name}</td>
                <td><mark>${p.stock}</mark></td>
            </tr>
            `).join("");
        }
      };
    }
  });

  // src/controllers/DashboardController.ts
  var DashboardController;
  var init_DashboardController = __esm({
    "src/controllers/DashboardController.ts"() {
      "use strict";
      init_DashboardView();
      DashboardController = class {
        view;
        api;
        constructor(api) {
          this.api = api;
          this.view = new DashboardView();
          this.loadSummary();
        }
        async loadSummary() {
          const result = await this.api.reportSummary();
          if (result.success && result.data) {
            this.view.renderMetrics({
              revenue: result.data.todayRevenue,
              trxCount: result.data.todayTrxCount,
              lowStockCount: result.data.lowStockCount
            });
            this.view.renderLowStockTable(result.data.lowStockProducts);
          } else {
            console.error("Gagal memuat laporan dashboard:", result.error);
          }
        }
      };
    }
  });

  // src/views/CategoryView.ts
  var CategoryView;
  var init_CategoryView = __esm({
    "src/views/CategoryView.ts"() {
      "use strict";
      CategoryView = class {
        tableBody;
        form;
        idInput;
        formSummary;
        formContainer;
        messageDiv;
        onSave;
        onDelete;
        constructor(onSave, onDelete) {
          this.onSave = onSave;
          this.onDelete = onDelete;
          this.tableBody = document.querySelector("#category-table-body");
          this.form = document.querySelector("#category-form");
          this.idInput = document.querySelector("#category-id");
          this.formSummary = document.querySelector("#category-form-summary");
          this.formContainer = document.querySelector("#category-form-container");
          this.messageDiv = document.querySelector("#category-message");
          this.form.addEventListener("submit", (e) => this.handleSubmit(e));
          this.form.addEventListener("reset", () => {
            this.idInput.value = "";
            this.formSummary.textContent = "Tambah Kategori Baru";
          });
        }
        /**
         * Render tabel kategori (nama, deskripsi, jumlah produk).
         * productCount sudah dihitung backend dan dikirim di dalam DTO.
         */
        renderCategories(categories) {
          if (categories.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center;">
                        Belum ada kategori
                    </td>
                </tr>
            `;
            return;
          }
          this.tableBody.innerHTML = categories.map((c) => `
            <tr data-category-id="${c.id}">
                <td>${this.escapeHtml(c.name)}</td>
                <td>${this.escapeHtml(c.description || "-")}</td>
                <td>${c.productCount}</td>
                <td>
                    <div class="grid" style="gap: 0.5rem;">
                        <button class="btn-edit outline" data-id="${c.id}">
                            Edit
                        </button>
                        <button class="btn-delete outline secondary" data-id="${c.id}">
                            Hapus
                        </button>
                    </div>
                </td>
            </tr>
        `).join("");
          this.bindRowEvents(categories);
        }
        /**
         * Isi form dengan data kategori untuk mode edit.
         */
        fillForm(category) {
          this.idInput.value = String(category.id);
          this.form.elements.namedItem("name").value = category.name;
          this.form.elements.namedItem("description").value = category.description;
          this.formSummary.textContent = `Edit Kategori: ${category.name}`;
          this.formContainer.open = true;
          this.form.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        /**
         * Reset form dan kembali ke mode tambah.
         */
        resetForm() {
          this.form.reset();
          this.idInput.value = "";
          this.formSummary.textContent = "Tambah Kategori Baru";
        }
        /**
         * Highlight baris kategori (animasi saat baru ditambahkan/diedit).
         */
        highlightRow(categoryId) {
          const row = this.tableBody.querySelector(`tr[data-category-id="${categoryId}"]`);
          row?.classList.add("row-highlight");
        }
        showSuccess(message) {
          this.messageDiv.textContent = message;
          this.messageDiv.style.display = "block";
          this.messageDiv.setAttribute("role", "alert");
          setTimeout(() => {
            this.messageDiv.style.display = "none";
          }, 3e3);
        }
        showError(message) {
          this.messageDiv.textContent = message;
          this.messageDiv.style.display = "block";
          this.messageDiv.style.color = "var(--pico-color-red-500, red)";
          setTimeout(() => {
            this.messageDiv.style.display = "none";
            this.messageDiv.style.color = "";
          }, 5e3);
        }
        // ==================== PRIVATE METHODS ====================
        handleSubmit(e) {
          e.preventDefault();
          const formData = new FormData(this.form);
          const rawId = this.idInput.value;
          this.onSave({
            id: rawId === "" ? null : Number(rawId),
            name: formData.get("name"),
            description: formData.get("description") ?? ""
          });
        }
        bindRowEvents(categories) {
          this.tableBody.querySelectorAll(".btn-delete").forEach((btn) => {
            btn.addEventListener("click", (e) => {
              const id = Number(e.currentTarget.dataset.id);
              if (confirm("Yakin hapus kategori ini?")) {
                this.onDelete(id);
              }
            });
          });
          this.tableBody.querySelectorAll(".btn-edit").forEach((btn) => {
            btn.addEventListener("click", (e) => {
              const id = Number(e.currentTarget.dataset.id);
              const category = categories.find((c) => c.id === id);
              if (category) {
                this.fillForm(category);
              }
            });
          });
        }
        escapeHtml(text) {
          const div = document.createElement("div");
          div.textContent = text;
          return div.innerHTML;
        }
      };
    }
  });

  // src/controllers/CategoryController.ts
  var CategoryController;
  var init_CategoryController = __esm({
    "src/controllers/CategoryController.ts"() {
      "use strict";
      init_CategoryView();
      CategoryController = class {
        view;
        api;
        constructor(api) {
          this.api = api;
          this.view = new CategoryView(
            (data) => this.handleSave(data),
            (id) => this.handleDelete(id)
          );
          this.loadCategories();
        }
        async handleSave(data) {
          const result = data.id === null ? await this.api.categoryCreate({ name: data.name, description: data.description }) : await this.api.categoryUpdate(data.id, { name: data.name, description: data.description });
          if (result.success && result.data) {
            const verb = data.id === null ? "ditambahkan" : "diperbarui";
            this.view.resetForm();
            await this.loadCategories();
            this.view.highlightRow(result.data.id);
            this.view.showSuccess(`Kategori "${result.data.name}" ${verb}.`);
          } else {
            this.view.showError(result.error ?? "Gagal menyimpan kategori.");
          }
        }
        async handleDelete(id) {
          const result = await this.api.categoryDelete(id);
          if (result.success) {
            await this.loadCategories();
            this.view.showSuccess("Kategori dihapus.");
          } else {
            this.view.showError(result.error ?? "Gagal menghapus kategori.");
          }
        }
        async loadCategories() {
          const result = await this.api.categoryGetAll();
          if (result.success && result.data) {
            this.view.renderCategories(result.data);
          } else {
            this.view.showError(result.error ?? "Gagal memuat kategori.");
          }
        }
      };
    }
  });

  // src/utils/datetime.ts
  function formatDateTimeJakarta(value) {
    const date = typeof value === "string" ? new Date(value) : value;
    return date.toLocaleString("id-ID", { timeZone: JAKARTA_TZ });
  }
  function jakartaDateString(value = /* @__PURE__ */ new Date()) {
    return value.toLocaleDateString("en-CA", { timeZone: JAKARTA_TZ });
  }
  var JAKARTA_TZ;
  var init_datetime = __esm({
    "src/utils/datetime.ts"() {
      "use strict";
      JAKARTA_TZ = "Asia/Jakarta";
    }
  });

  // src/views/TransactionView.ts
  var TransactionView;
  var init_TransactionView = __esm({
    "src/views/TransactionView.ts"() {
      "use strict";
      init_datetime();
      TransactionView = class {
        productSelect;
        qtyInput;
        cartBody;
        cartTotalEl;
        receiptPre;
        historyBody;
        messageDiv;
        onAddToCart;
        onRemoveItem;
        /** Dipanggil saat tombol "Proses Transaksi" ditekan — Controller membuka PaymentModal. */
        onProcess;
        constructor(onAddToCart, onRemoveItem, onProcess) {
          this.onAddToCart = onAddToCart;
          this.onRemoveItem = onRemoveItem;
          this.onProcess = onProcess;
          this.productSelect = document.querySelector("#trx-product-select");
          this.qtyInput = document.querySelector("#trx-qty");
          this.cartBody = document.querySelector("#trx-cart-body");
          this.cartTotalEl = document.querySelector("#trx-cart-total");
          this.receiptPre = document.querySelector("#trx-receipt");
          this.historyBody = document.querySelector("#trx-history-body");
          this.messageDiv = document.querySelector("#trx-message");
          document.querySelector("#trx-btn-add").addEventListener("click", (e) => {
            e.preventDefault();
            this.onAddToCart(Number(this.productSelect.value), Number(this.qtyInput.value));
          });
          document.querySelector("#trx-btn-process").addEventListener("click", (e) => {
            e.preventDefault();
            this.onProcess();
          });
        }
        /** Isi dropdown produk (nama + stok tersisa). */
        renderProductOptions(products) {
          this.productSelect.innerHTML = '<option value="">-- Pilih Produk --</option>' + products.map((p) => `
                <option value="${p.id}" ${p.stock === 0 ? "disabled" : ""}>
                    ${this.escapeHtml(p.name)} \u2014 Rp ${p.price.toLocaleString("id-ID")} (stok: ${p.stock})
                </option>
            `).join("");
        }
        renderCart(items, total) {
          if (items.length === 0) {
            this.cartBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center;">Keranjang kosong</td>
                </tr>
            `;
          } else {
            this.cartBody.innerHTML = items.map((item) => `
                <tr>
                    <td>${this.escapeHtml(item.productName)}</td>
                    <td>Rp ${item.price.toLocaleString("id-ID")}</td>
                    <td>${item.quantity}</td>
                    <td>Rp ${item.subtotal.toLocaleString("id-ID")}</td>
                    <td>
                        <button class="btn-remove outline secondary" data-id="${item.productId}">
                            Hapus
                        </button>
                    </td>
                </tr>
            `).join("");
            this.cartBody.querySelectorAll(".btn-remove").forEach((btn) => {
              btn.addEventListener("click", (e) => {
                const id = Number(e.currentTarget.dataset.id);
                this.onRemoveItem(id);
              });
            });
          }
          this.cartTotalEl.textContent = `Rp ${total.toLocaleString("id-ID")}`;
        }
        renderHistory(transactions) {
          if (transactions.length === 0) {
            this.historyBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center;">Belum ada transaksi</td>
                </tr>
            `;
            return;
          }
          this.historyBody.innerHTML = transactions.map((t) => `
            <tr>
                <td><code>${this.escapeHtml(t.code)}</code></td>
                <td>${formatDateTimeJakarta(t.transactionDate)}</td>
                <td>${this.escapeHtml(t.paymentMethod)}</td>
                <td>Rp ${t.totalAmount.toLocaleString("id-ID")}</td>
                <td>${t.status === "SUCCESS" ? "\u2705" : "\u274C"} ${this.escapeHtml(t.status)}</td>
            </tr>
        `).join("");
        }
        showReceipt(receipt) {
          this.receiptPre.textContent = receipt;
          this.receiptPre.style.display = "block";
        }
        hideReceipt() {
          this.receiptPre.style.display = "none";
        }
        resetInputs() {
          this.qtyInput.value = "1";
          this.productSelect.value = "";
        }
        showSuccess(message) {
          this.messageDiv.textContent = message;
          this.messageDiv.style.display = "block";
          this.messageDiv.style.color = "";
          setTimeout(() => {
            this.messageDiv.style.display = "none";
          }, 3e3);
        }
        /** Pesan error dari Backend (validasi stok, uang kurang, dsb). */
        showError(message) {
          this.messageDiv.textContent = message;
          this.messageDiv.style.display = "block";
          this.messageDiv.style.color = "var(--pico-color-red-500, red)";
          setTimeout(() => {
            this.messageDiv.style.display = "none";
            this.messageDiv.style.color = "";
          }, 5e3);
        }
        escapeHtml(text) {
          const div = document.createElement("div");
          div.textContent = text;
          return div.innerHTML;
        }
      };
    }
  });

  // src/services/QRCodeService.ts
  var QRCodeService;
  var init_QRCodeService = __esm({
    "src/services/QRCodeService.ts"() {
      "use strict";
      QRCodeService = class {
        baseUrl = "https://api.qrserver.com/v1/create-qr-code/";
        async generateQR(transactionCode, amount) {
          const payload = `${transactionCode}|${amount}|${Date.now()}`;
          const url = `${this.baseUrl}?size=300x300&data=${encodeURIComponent(payload)}`;
          try {
            const response = await fetch(url, { method: "HEAD" });
            if (!response.ok) {
              throw new Error(`QR API error: ${response.status}`);
            }
            return url;
          } catch (err) {
            console.error("QR Code generation failed:", err);
            return "";
          }
        }
        async renderQR(container, transactionCode, amount) {
          container.innerHTML = `<p aria-busy="true">Generating QR Code...</p>`;
          const url = await this.generateQR(transactionCode, amount);
          if (url) {
            container.innerHTML = `
                <img src="${url}" alt="QR Code Payment"
                    style="max-width: 300px; border: 1px solid #ccc; border-color: black;">
                <p><small>Scan QR code untuk membayar</small></p>
            `;
          } else {
            container.innerHTML = `
                <p style="color: red;">
                    Gagal generate QR Code. Silakan gunakan metode pembayaran lain.
                </p>
            `;
          }
        }
      };
    }
  });

  // src/views/PaymentModal.ts
  var PaymentModal;
  var init_PaymentModal = __esm({
    "src/views/PaymentModal.ts"() {
      "use strict";
      init_QRCodeService();
      PaymentModal = class {
        modalEl = null;
        qrService = new QRCodeService();
        /**
         * Tampilkan modal pembayaran.
         * @param totalAmount Total yang harus dibayar
         * @param onConfirm Callback saat pembayaran dikonfirmasi
         */
        show(totalAmount, onConfirm) {
          this.modalEl = document.createElement("dialog");
          this.modalEl.id = "payment-modal";
          this.modalEl.innerHTML = `
            <article style="min-width: 400px;">
                <header>
                    <h3>Pembayaran</h3>
                    <p>Total: <strong>Rp ${totalAmount.toLocaleString("id-ID")}</strong></p>
                </header>

                <div>
                    <p>Pilih metode pembayaran:</p>

                    <!-- Cash Payment -->
                    <details open>
                        <summary>Tunai (Cash)</summary>
                        <label>
                            Uang Diterima (Rp)
                            <input type="number" id="cash-received" min="${totalAmount}"
                                   placeholder="Masukkan jumlah uang" />
                        </label>
                        <p id="cash-change" style="font-weight: bold;"></p>
                        <button id="btn-pay-cash" class="contrast">Bayar Tunai</button>
                    </details>

                    <!-- QRIS Payment -->
                    <details id="qris-details">
                        <summary>QRIS</summary>
                        <div id="qris-container" style="text-align: center;">
                            <p>QR Code akan di-generate dari API</p>
                            <div id="qr-image-container"></div>
                        </div>
                        <button id="btn-pay-qris">Konfirmasi QRIS</button>
                    </details>

                    <!-- Transfer Payment -->
                    <details>
                        <summary>Transfer Bank</summary>
                        <label>
                            Bank
                            <select id="transfer-bank">
                                <option value="BCA">BCA</option>
                                <option value="BNI">BNI</option>
                                <option value="BRI">BRI</option>
                                <option value="MANDIRI">Mandiri</option>
                            </select>
                        </label>
                        <button id="btn-pay-transfer">Konfirmasi Transfer</button>
                    </details>
                </div>

                <footer>
                    <button id="btn-cancel-payment" class="outline secondary">Batal</button>
                </footer>
            </article>
        `;
          document.body.appendChild(this.modalEl);
          this.modalEl.showModal();
          const cashInput = this.modalEl.querySelector("#cash-received");
          const cashChange = this.modalEl.querySelector("#cash-change");
          cashInput.addEventListener("input", () => {
            const received = Number(cashInput.value);
            if (received >= totalAmount) {
              const change = received - totalAmount;
              cashChange.textContent = `Kembalian: Rp ${change.toLocaleString("id-ID")}`;
              cashChange.style.color = "green";
            } else {
              cashChange.textContent = "Uang belum cukup";
              cashChange.style.color = "red";
            }
          });
          const qrisDetails = this.modalEl.querySelector("#qris-details");
          qrisDetails.addEventListener("toggle", () => {
            if (qrisDetails.open) {
              const container = this.modalEl.querySelector("#qr-image-container");
              void this.qrService.renderQR(container, `PAY-${Date.now()}`, totalAmount);
            }
          });
          this.modalEl.querySelector("#btn-pay-cash").addEventListener("click", () => {
            const received = Number(cashInput.value);
            if (received < totalAmount) {
              alert("Uang tidak cukup!");
              return;
            }
            this.close();
            onConfirm({ method: "CASH", cashReceived: received });
          });
          this.modalEl.querySelector("#btn-pay-qris").addEventListener("click", () => {
            this.close();
            onConfirm({ method: "QRIS" });
          });
          this.modalEl.querySelector("#btn-pay-transfer").addEventListener("click", () => {
            const bank = this.modalEl.querySelector("#transfer-bank").value;
            this.close();
            onConfirm({ method: "TRANSFER", bankName: bank });
          });
          this.modalEl.querySelector("#btn-cancel-payment").addEventListener("click", () => {
            this.close();
          });
        }
        /**
         * Tutup dan hapus modal.
         */
        close() {
          if (this.modalEl) {
            this.modalEl.close();
            this.modalEl.remove();
            this.modalEl = null;
          }
        }
      };
    }
  });

  // src/services/CurrencyService.ts
  var CurrencyService_exports = {};
  __export(CurrencyService_exports, {
    CurrencyService: () => CurrencyService
  });
  var CurrencyService;
  var init_CurrencyService = __esm({
    "src/services/CurrencyService.ts"() {
      "use strict";
      CurrencyService = class {
        cachedRate = null;
        CACHE_DURATION = 60 * 60 * 1e3;
        async getUSDRate() {
          if (this.cachedRate && Date.now() - this.cachedRate.fetchedAt < this.CACHE_DURATION) {
            return this.cachedRate.rate;
          }
          try {
            const response = await fetch("https://open.er-api.com/v6/latest/IDR");
            if (!response.ok) {
              throw new Error(`Exchange Rate API error: ${response.status}`);
            }
            const data = await response.json();
            if (data.result !== "success") {
              throw new Error("Exchange Rate API returned error result");
            }
            const rate = data.rates.USD;
            this.cachedRate = { rate, fetchedAt: Date.now() };
            return rate;
          } catch (err) {
            if (this.cachedRate) {
              console.warn("API failed, using cached rate:", err);
              return this.cachedRate.rate;
            }
            throw new Error("Gagal mengambil kurs. Periksa koneksi internet.");
          }
        }
        async convertToUSD(amountIDR) {
          const rate = await this.getUSDRate();
          return amountIDR * rate;
        }
        async formatAsUSD(amountIDR) {
          const usd = await this.convertToUSD(amountIDR);
          return `USD ${usd.toFixed(2)}`;
        }
      };
    }
  });

  // src/views/ReceiptView.ts
  var ReceiptView;
  var init_ReceiptView = __esm({
    "src/views/ReceiptView.ts"() {
      "use strict";
      init_datetime();
      ReceiptView = class {
        /**
         * Tampilkan receipt dalam dialog.
         */
        show(transaction) {
          const modal = document.createElement("dialog");
          modal.innerHTML = `
            <article style="min-width: 350px; font-family: monospace;">
                <header style="text-align: center;">
                    <h3>MINI POS SYSTEM</h3>
                    <small>Struk Pembayaran</small>
                </header>

                <div style="border-top: 2px dashed; border-bottom: 2px dashed; padding: 0.5rem 0;">
                    <p>
                        <small>Kode: ${transaction.code}</small><br>
                        <small>Tanggal: ${formatDateTimeJakarta(transaction.transactionDate)} WIB</small><br>
                        <small>Payment: ${transaction.paymentMethod}</small>
                    </p>
                </div>

                <table style="width: 100%; font-size: 0.85rem;">
                    <tbody>
                        ${transaction.items.map((item) => `
                            <tr>
                                <td>${item.productName}</td>
                                <td style="text-align: right;">
                                    ${item.quantity} x ${item.price.toLocaleString("id-ID")}
                                </td>
                            </tr>
                            <tr>
                                <td></td>
                                <td style="text-align: right;">
                                    <strong>Rp ${item.subtotal.toLocaleString("id-ID")}</strong>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>

                <div style="border-top: 2px solid; padding-top: 0.5rem; margin-top: 0.5rem;">
                    <p style="font-size: 1.25rem; font-weight: bold;">
                        TOTAL: Rp ${transaction.totalAmount.toLocaleString("id-ID")}
                    </p>
                    <p id="receipt-usd" style="font-size: 0.85rem; color: gray;"></p>
                </div>

                <footer style="text-align: center;">
                    <small>Terima kasih atas kunjungan Anda!</small>
                    <br><br>
                    <button id="btn-show-usd" class="outline" style="font-size: 0.8rem;">
                        Show in USD
                    </button>
                    <button id="btn-close-receipt">Tutup</button>
                </footer>
            </article>
        `;
          document.body.appendChild(modal);
          modal.showModal();
          modal.querySelector("#btn-close-receipt").addEventListener("click", () => {
            modal.close();
            modal.remove();
          });
          modal.querySelector("#btn-show-usd").addEventListener("click", async () => {
            const usdEl = modal.querySelector("#receipt-usd");
            usdEl.textContent = "Fetching exchange rate...";
            try {
              const { CurrencyService: CurrencyService2 } = await Promise.resolve().then(() => (init_CurrencyService(), CurrencyService_exports));
              const currencyService = new CurrencyService2();
              const rate = await currencyService.getUSDRate();
              const usdAmount = (transaction.totalAmount * rate).toFixed(2);
              usdEl.textContent = `\u2248 USD ${usdAmount}`;
            } catch {
              usdEl.textContent = "Gagal mengambil kurs";
            }
          });
        }
      };
    }
  });

  // src/models/BaseModel.ts
  var BaseModel;
  var init_BaseModel = __esm({
    "src/models/BaseModel.ts"() {
      "use strict";
      BaseModel = class {
        _id;
        _createdAt;
        constructor(id) {
          if (id < 0) throw new Error("ID tidak boleh negatif");
          this._id = id;
          this._createdAt = /* @__PURE__ */ new Date();
        }
        get id() {
          return this._id;
        }
        get createdAt() {
          return this._createdAt;
        }
        /**
         * Default toString - bisa di-override oleh subclass.
         * Menggunakan constructor.name untuk mendapatkan nama class secara dinamis.
         */
        toString() {
          return `${this.constructor.name}#${this._id}`;
        }
      };
    }
  });

  // src/models/Transaction.ts
  var Transaction;
  var init_Transaction = __esm({
    "src/models/Transaction.ts"() {
      "use strict";
      init_BaseModel();
      Transaction = class extends BaseModel {
        _code;
        _userId;
        _items;
        _totalAmount;
        _paymentMethod;
        _status;
        _transactionDate;
        constructor(id, code, userId, items, totalAmount, paymentMethod, status = "SUCCESS", transactionDate = /* @__PURE__ */ new Date()) {
          super(id);
          this._code = code;
          this._userId = userId;
          this._items = [...items];
          this._totalAmount = totalAmount;
          this._paymentMethod = paymentMethod;
          this._status = status;
          this._transactionDate = transactionDate;
        }
        get code() {
          return this._code;
        }
        get userId() {
          return this._userId;
        }
        get items() {
          return [...this._items];
        }
        get totalAmount() {
          return this._totalAmount;
        }
        get paymentMethod() {
          return this._paymentMethod;
        }
        get status() {
          return this._status;
        }
        get transactionDate() {
          return this._transactionDate;
        }
        toString() {
          return `[TRX#${this.id}] ${this._code} | Rp ${this._totalAmount.toLocaleString("id-ID")} | ${this._paymentMethod} | ${this._status}`;
        }
      };
    }
  });

  // src/utils/mappers.ts
  function dtoToTransaction(dto) {
    return new Transaction(
      dto.id,
      dto.code,
      dto.userId,
      dto.items,
      dto.totalAmount,
      dto.paymentMethod,
      dto.status,
      new Date(dto.transactionDate)
    );
  }
  var init_mappers = __esm({
    "src/utils/mappers.ts"() {
      "use strict";
      init_Transaction();
    }
  });

  // src/controllers/TransactionController.ts
  var TransactionController;
  var init_TransactionController = __esm({
    "src/controllers/TransactionController.ts"() {
      "use strict";
      init_TransactionView();
      init_PaymentModal();
      init_ReceiptView();
      init_mappers();
      init_session();
      TransactionController = class {
        view;
        api;
        cart = [];
        products = [];
        paymentModal = new PaymentModal();
        receiptView = new ReceiptView();
        constructor(api) {
          this.api = api;
          this.view = new TransactionView(
            (productId, qty) => this.handleAddToCart(productId, qty),
            (productId) => this.handleRemoveItem(productId),
            () => this.handleCheckout()
          );
          this.loadProducts();
          this.loadHistory();
          this.view.renderCart(this.cart, 0);
        }
        // ==================== ALGORITMA KERANJANG ====================
        handleAddToCart(productId, quantity) {
          if (!productId) {
            this.view.showError("Pilih produk terlebih dahulu.");
            return;
          }
          if (!Number.isInteger(quantity) || quantity <= 0) {
            this.view.showError("Qty harus bilangan bulat lebih dari 0.");
            return;
          }
          const product = this.products.find((p) => p.id === productId);
          if (!product) return;
          const existing = this.cart.find((item) => item.productId === productId);
          const totalQty = (existing?.quantity ?? 0) + quantity;
          if (totalQty > product.stock) {
            this.view.showError(
              `Stok "${product.name}" tidak cukup (sisa: ${product.stock}, di keranjang: ${existing?.quantity ?? 0})`
            );
            return;
          }
          if (existing) {
            existing.quantity = totalQty;
            existing.subtotal = existing.price * totalQty;
          } else {
            this.cart.push({
              productId: product.id,
              productName: product.name,
              price: product.price,
              quantity,
              subtotal: product.price * quantity
            });
          }
          this.view.hideReceipt();
          this.renderCart();
        }
        handleRemoveItem(productId) {
          this.cart = this.cart.filter((item) => item.productId !== productId);
          this.renderCart();
        }
        get cartTotal() {
          return this.cart.reduce((sum, item) => sum + item.subtotal, 0);
        }
        renderCart() {
          this.view.renderCart(this.cart, this.cartTotal);
        }
        // ==================== CHECKOUT ====================
        /**
         * Flow pembayaran (Praktikum 10): pilih method → proses → receipt.
         * Tombol "Proses Transaksi" membuka PaymentModal; setelah user memilih
         * metode, data dikirim ke backend (strategy dibuat di server via
         * PaymentFactory), lalu struk ditampilkan lewat ReceiptView.
         */
        handleCheckout() {
          if (this.cart.length === 0) {
            this.view.showError("Keranjang kosong \u2014 tambahkan item dulu.");
            return;
          }
          this.paymentModal.show(this.cartTotal, (payment) => {
            void this.processPayment(payment);
          });
        }
        async processPayment(payment) {
          const payload = {
            userId: getCurrentUser()?.id ?? 0,
            items: this.cart.map((item) => ({
              productId: item.productId,
              quantity: item.quantity
            })),
            paymentMethod: payment.method
          };
          if (payment.cashReceived !== void 0) {
            payload.cashReceived = payment.cashReceived;
          }
          if (payment.bankName !== void 0) {
            payload.bankName = payment.bankName;
          }
          const result = await this.api.transactionProcess(payload);
          if (result.success && result.data) {
            this.view.showSuccess(`Transaksi ${result.data.code} berhasil!`);
            this.receiptView.show(dtoToTransaction(result.data));
            this.cart = [];
            this.renderCart();
            this.view.resetInputs();
            await this.loadProducts();
            await this.loadHistory();
          } else {
            this.view.showError(result.error ?? "Transaksi gagal tanpa pesan.");
          }
        }
        // ==================== DATA LOADING ====================
        async loadProducts() {
          const result = await this.api.productGetAll();
          if (result.success && result.data) {
            this.products = result.data;
            this.view.renderProductOptions(this.products);
          }
        }
        async loadHistory() {
          const result = await this.api.transactionGetAll();
          if (result.success && result.data) {
            this.view.renderHistory(result.data);
          }
        }
      };
    }
  });

  // src/reports/SalesReport.ts
  var SalesReport;
  var init_SalesReport = __esm({
    "src/reports/SalesReport.ts"() {
      "use strict";
      init_datetime();
      SalesReport = class {
        constructor(transactions) {
          this.transactions = transactions;
        }
        transactions;
        totalRevenue() {
          return this.transactions.filter((t) => t.status === "SUCCESS").reduce((sum, t) => sum + t.totalAmount, 0);
        }
        successfulTransactionCount() {
          return this.transactions.filter((t) => t.status === "SUCCESS").length;
        }
        revenueByPaymentMethod() {
          return this.transactions.filter((t) => t.status === "SUCCESS").reduce((map, t) => {
            const current = map.get(t.paymentMethod) ?? 0;
            map.set(t.paymentMethod, current + t.totalAmount);
            return map;
          }, /* @__PURE__ */ new Map());
        }
        topSellingProducts(n = 5) {
          const allItems = this.transactions.filter((t) => t.status === "SUCCESS").flatMap((t) => t.items);
          const grouped = allItems.reduce((map, item) => {
            const key = item.productName;
            const existing = map.get(key) ?? { productName: key, qtySold: 0, revenue: 0 };
            existing.qtySold += item.quantity;
            existing.revenue += item.subtotal;
            map.set(key, existing);
            return map;
          }, /* @__PURE__ */ new Map());
          return Array.from(grouped.values()).sort((a, b) => b.qtySold - a.qtySold).slice(0, n);
        }
        transactionsByDateRange(start, end) {
          return this.transactions.filter(
            (t) => t.transactionDate >= start && t.transactionDate <= end
          );
        }
        dailySummary(dateString) {
          const dayTrx = this.transactions.filter(
            (t) => jakartaDateString(t.transactionDate) === dateString && t.status === "SUCCESS"
          );
          return {
            count: dayTrx.length,
            revenue: dayTrx.reduce((sum, t) => sum + t.totalAmount, 0)
          };
        }
        dailyRevenue() {
          const dailyMap = this.transactions.filter((t) => t.status === "SUCCESS").reduce((map, t) => {
            const dateKey = jakartaDateString(t.transactionDate);
            const current = map.get(dateKey) ?? 0;
            map.set(dateKey, current + t.totalAmount);
            return map;
          }, /* @__PURE__ */ new Map());
          return new Map(
            Array.from(dailyMap.entries()).sort((a, b) => a[0].localeCompare(b[0]))
          );
        }
        exportToCSV() {
          const header = "Kode, Tanggal, Payment Method, Total, Status";
          const rows = this.transactions.filter((t) => t.status === "SUCCESS").map((t) => [
            t.code,
            jakartaDateString(t.transactionDate),
            t.paymentMethod,
            t.totalAmount,
            t.status
          ].join(","));
          return [header, ...rows].join("\n");
        }
      };
    }
  });

  // src/views/ReportView.ts
  var ReportView;
  var init_ReportView = __esm({
    "src/views/ReportView.ts"() {
      "use strict";
      init_SalesReport();
      init_datetime();
      ReportView = class {
        tableBody;
        byMethodBody;
        totalRevenueEl;
        trxCountEl;
        exportBtn;
        filterBtn;
        startDateInput;
        endDateInput;
        onFilter;
        onExport;
        constructor(onFilter, onExport) {
          this.onFilter = onFilter;
          this.onExport = onExport;
          this.tableBody = document.querySelector("#report-table-body");
          this.byMethodBody = document.querySelector("#report-by-method");
          this.totalRevenueEl = document.querySelector("#report-total-revenue");
          this.trxCountEl = document.querySelector("#report-trx-count");
          this.exportBtn = document.querySelector("#btn-export-csv");
          this.filterBtn = document.querySelector("#btn-filter-report");
          this.startDateInput = document.querySelector("#report-start-date");
          this.endDateInput = document.querySelector("#report-end-date");
          const today = jakartaDateString();
          this.startDateInput.value = `${today.slice(0, 7)}-01`;
          this.endDateInput.value = today;
          this.filterBtn.addEventListener("click", () => {
            this.onFilter(this.startDateInput.value, this.endDateInput.value);
          });
          this.exportBtn.addEventListener("click", () => this.onExport());
        }
        /**
         * Render report data.
         */
        renderReport(transactions) {
          const report = new SalesReport(transactions);
          this.totalRevenueEl.textContent = `Rp ${report.totalRevenue().toLocaleString("id-ID")}`;
          this.trxCountEl.textContent = String(report.successfulTransactionCount());
          const byMethod = report.revenueByPaymentMethod();
          this.byMethodBody.innerHTML = Array.from(byMethod.entries()).map(([method, revenue]) => {
            const count = transactions.filter((t) => t.paymentMethod === method && t.status === "SUCCESS").length;
            return `
                <tr>
                    <td><strong>${method}</strong></td>
                    <td>${count}</td>
                    <td>Rp ${revenue.toLocaleString("id-ID")}</td>
                </tr>
            `;
          }).join("");
          if (transactions.length === 0) {
            this.tableBody.innerHTML = `
                <tr><td colspan="5" style="text-align: center;">Tidak ada transaksi</td></tr>
            `;
            return;
          }
          this.tableBody.innerHTML = transactions.map((t) => `
            <tr>
                <td><code>${t.code}</code></td>
                <td>${formatDateTimeJakarta(t.transactionDate)}</td>
                <td>${t.paymentMethod}</td>
                <td>Rp ${t.totalAmount.toLocaleString("id-ID")}</td>
                <td>${t.status === "SUCCESS" ? "<mark>SUCCESS</mark>" : t.status}</td>
            </tr>
        `).join("");
        }
      };
    }
  });

  // src/controllers/ReportController.ts
  var ReportController;
  var init_ReportController = __esm({
    "src/controllers/ReportController.ts"() {
      "use strict";
      init_ReportView();
      init_SalesReport();
      init_mappers();
      init_datetime();
      ReportController = class {
        constructor(api) {
          this.api = api;
          this.view = new ReportView(
            (start, end) => this.handleFilter(start, end),
            () => this.handleExport()
          );
          const today = jakartaDateString();
          void this.handleFilter(`${today.slice(0, 7)}-01`, today);
        }
        api;
        view;
        currentTransactions = [];
        async handleFilter(startDate, endDate) {
          try {
            const result = await this.api.transactionGetByDateRange(startDate, endDate);
            if (!result.success || !result.data) {
              throw new Error(result.error ?? "Gagal memuat data laporan");
            }
            this.currentTransactions = result.data.map(dtoToTransaction);
            this.view.renderReport(this.currentTransactions);
          } catch (err) {
            console.error("Filter error:", err);
          }
        }
        handleExport() {
          if (this.currentTransactions.length === 0) {
            alert("Tidak ada data untuk di-export");
            return;
          }
          const report = new SalesReport(this.currentTransactions);
          const csv = report.exportToCSV();
          const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = `sales-report-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`;
          link.click();
          URL.revokeObjectURL(link.href);
        }
      };
    }
  });

  // src/views/UserView.ts
  var UserView;
  var init_UserView = __esm({
    "src/views/UserView.ts"() {
      "use strict";
      UserView = class {
        form;
        idInput;
        usernameInput;
        fullNameInput;
        roleSelect;
        passwordInput;
        passwordHint;
        formTitle;
        tableBody;
        messageDiv;
        onSave;
        onDelete;
        constructor(onSave, onDelete) {
          this.onSave = onSave;
          this.onDelete = onDelete;
          this.form = document.querySelector("#user-form");
          this.idInput = document.querySelector("#user-id");
          this.usernameInput = document.querySelector("#user-username");
          this.fullNameInput = document.querySelector("#user-fullname");
          this.roleSelect = document.querySelector("#user-role");
          this.passwordInput = document.querySelector("#user-password");
          this.passwordHint = document.querySelector("#user-password-hint");
          this.formTitle = document.querySelector("#user-form-title");
          this.tableBody = document.querySelector("#user-table-body");
          this.messageDiv = document.querySelector("#user-message");
          this.form.addEventListener("submit", (e) => {
            e.preventDefault();
            const id = this.idInput.value === "" ? null : Number(this.idInput.value);
            this.onSave(id, {
              username: this.usernameInput.value,
              fullName: this.fullNameInput.value,
              role: this.roleSelect.value,
              password: this.passwordInput.value
            });
          });
          document.querySelector("#btn-user-cancel").addEventListener("click", () => {
            this.resetForm();
          });
        }
        renderUsers(users) {
          if (users.length === 0) {
            this.tableBody.innerHTML = `
                <tr><td colspan="5" style="text-align: center;">Belum ada pengguna</td></tr>
            `;
            return;
          }
          this.tableBody.innerHTML = users.map((u) => `
            <tr>
                <td><code>${this.escapeHtml(u.username)}</code></td>
                <td>${this.escapeHtml(u.fullName)}</td>
                <td>${this.escapeHtml(u.role)}</td>
                <td>${u.isActive ? "<mark>Aktif</mark>" : "Nonaktif"}</td>
                <td>
                    <button class="btn-user-edit outline" data-id="${u.id}">Edit</button>
                    ${u.isActive ? `
                        <button class="btn-user-delete outline secondary" data-id="${u.id}">
                            Nonaktifkan
                        </button>` : ""}
                </td>
            </tr>
        `).join("");
          this.tableBody.querySelectorAll(".btn-user-edit").forEach((btn) => {
            btn.addEventListener("click", (e) => {
              const id = Number(e.currentTarget.dataset.id);
              const user = users.find((u) => u.id === id);
              if (user) this.fillForm(user);
            });
          });
          this.tableBody.querySelectorAll(".btn-user-delete").forEach((btn) => {
            btn.addEventListener("click", (e) => {
              const id = Number(e.currentTarget.dataset.id);
              if (confirm("Nonaktifkan user ini? User tidak bisa login lagi.")) {
                this.onDelete(id);
              }
            });
          });
        }
        fillForm(user) {
          this.idInput.value = String(user.id);
          this.usernameInput.value = user.username;
          this.usernameInput.disabled = true;
          this.fullNameInput.value = user.fullName;
          this.roleSelect.value = user.role;
          this.passwordInput.value = "";
          this.passwordHint.style.display = "block";
          this.formTitle.textContent = `Edit Pengguna: ${user.username}`;
        }
        resetForm() {
          this.form.reset();
          this.idInput.value = "";
          this.usernameInput.disabled = false;
          this.passwordHint.style.display = "none";
          this.formTitle.textContent = "Tambah Pengguna";
        }
        showSuccess(message) {
          this.showMessage(message, "");
        }
        showError(message) {
          this.showMessage(message, "var(--pico-color-red-500, red)");
        }
        showMessage(message, color) {
          this.messageDiv.textContent = message;
          this.messageDiv.style.display = "block";
          this.messageDiv.style.color = color;
          setTimeout(() => {
            this.messageDiv.style.display = "none";
          }, 4e3);
        }
        escapeHtml(text) {
          const div = document.createElement("div");
          div.textContent = text;
          return div.innerHTML;
        }
      };
    }
  });

  // src/controllers/UserController.ts
  var UserController;
  var init_UserController = __esm({
    "src/controllers/UserController.ts"() {
      "use strict";
      init_UserView();
      UserController = class {
        constructor(api) {
          this.api = api;
          this.view = new UserView(
            (id, data) => void this.handleSave(id, data),
            (id) => void this.handleDelete(id)
          );
          void this.loadUsers();
        }
        api;
        view;
        async loadUsers() {
          const result = await this.api.userGetAll();
          if (result.success && result.data) {
            this.view.renderUsers(result.data);
          } else {
            this.view.showError(result.error ?? "Gagal memuat daftar pengguna.");
          }
        }
        async handleSave(id, data) {
          const result = id === null ? await this.api.userCreate(data) : await this.api.userUpdate(id, data);
          if (result.success) {
            this.view.showSuccess(id === null ? "Pengguna berhasil ditambahkan." : "Pengguna berhasil diubah.");
            this.view.resetForm();
            await this.loadUsers();
          } else {
            this.view.showError(result.error ?? "Gagal menyimpan pengguna.");
          }
        }
        async handleDelete(id) {
          const result = await this.api.userDelete(id);
          if (result.success) {
            this.view.showSuccess("Pengguna dinonaktifkan.");
            await this.loadUsers();
          } else {
            this.view.showError(result.error ?? "Gagal menonaktifkan pengguna.");
          }
        }
      };
    }
  });

  // src/views/SupplierView.ts
  var SupplierView;
  var init_SupplierView = __esm({
    "src/views/SupplierView.ts"() {
      "use strict";
      SupplierView = class {
        tableBody;
        form;
        idInput;
        formSummary;
        formContainer;
        messageDiv;
        onSave;
        onDelete;
        constructor(onSave, onDelete) {
          this.onSave = onSave;
          this.onDelete = onDelete;
          this.tableBody = document.querySelector("#supplier-table-body");
          this.form = document.querySelector("#supplier-form");
          this.idInput = document.querySelector("#supplier-id");
          this.formSummary = document.querySelector("#supplier-form-summary");
          this.formContainer = document.querySelector("#supplier-form-container");
          this.messageDiv = document.querySelector("#supplier-message");
          this.form.addEventListener("submit", (e) => this.handleSubmit(e));
          this.form.addEventListener("reset", () => {
            this.idInput.value = "";
            this.formSummary.textContent = "Tambah Supplier Baru";
          });
        }
        renderSuppliers(suppliers) {
          if (suppliers.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center;">
                        Belum ada supplier
                    </td>
                </tr>
            `;
            return;
          }
          this.tableBody.innerHTML = suppliers.map((s) => `
            <tr data-supplier-id="${s.id}">
                <td>${this.escapeHtml(s.name)}</td>
                <td>${this.escapeHtml(s.contactPerson || "-")}</td>
                <td>${this.escapeHtml(s.phone)}</td>
                <td>${this.escapeHtml(s.email || "-")}</td>
                <td>${s.purchaseCount}</td>
                <td>
                    <div class="grid" style="gap: 0.5rem;">
                        <button class="btn-edit outline" data-id="${s.id}">
                            Edit
                        </button>
                        <button class="btn-delete outline secondary" data-id="${s.id}">
                            Hapus
                        </button>
                    </div>
                </td>
            </tr>
        `).join("");
          this.bindRowEvents(suppliers);
        }
        /**
         * Isi form dengan data supplier untuk mode edit.
         */
        fillForm(supplier) {
          this.idInput.value = String(supplier.id);
          const el = this.form.elements;
          el.namedItem("name").value = supplier.name;
          el.namedItem("contactPerson").value = supplier.contactPerson;
          el.namedItem("phone").value = supplier.phone;
          el.namedItem("email").value = supplier.email;
          el.namedItem("address").value = supplier.address;
          this.formSummary.textContent = `Edit Supplier: ${supplier.name}`;
          this.formContainer.open = true;
          this.form.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        resetForm() {
          this.form.reset();
          this.idInput.value = "";
          this.formSummary.textContent = "Tambah Supplier Baru";
        }
        highlightRow(supplierId) {
          const row = this.tableBody.querySelector(`tr[data-supplier-id="${supplierId}"]`);
          row?.classList.add("row-highlight");
        }
        showSuccess(message) {
          this.messageDiv.textContent = message;
          this.messageDiv.style.display = "block";
          this.messageDiv.setAttribute("role", "alert");
          setTimeout(() => {
            this.messageDiv.style.display = "none";
          }, 3e3);
        }
        showError(message) {
          this.messageDiv.textContent = message;
          this.messageDiv.style.display = "block";
          this.messageDiv.style.color = "var(--pico-color-red-500, red)";
          setTimeout(() => {
            this.messageDiv.style.display = "none";
            this.messageDiv.style.color = "";
          }, 5e3);
        }
        // ==================== PRIVATE METHODS ====================
        handleSubmit(e) {
          e.preventDefault();
          const formData = new FormData(this.form);
          const rawId = this.idInput.value;
          this.onSave({
            id: rawId === "" ? null : Number(rawId),
            name: formData.get("name"),
            contactPerson: formData.get("contactPerson") ?? "",
            phone: formData.get("phone"),
            email: formData.get("email") ?? "",
            address: formData.get("address") ?? ""
          });
        }
        bindRowEvents(suppliers) {
          this.tableBody.querySelectorAll(".btn-delete").forEach((btn) => {
            btn.addEventListener("click", (e) => {
              const id = Number(e.currentTarget.dataset.id);
              if (confirm("Yakin hapus supplier ini? Riwayat pembelian tetap tersimpan.")) {
                this.onDelete(id);
              }
            });
          });
          this.tableBody.querySelectorAll(".btn-edit").forEach((btn) => {
            btn.addEventListener("click", (e) => {
              const id = Number(e.currentTarget.dataset.id);
              const supplier = suppliers.find((s) => s.id === id);
              if (supplier) {
                this.fillForm(supplier);
              }
            });
          });
        }
        escapeHtml(text) {
          const div = document.createElement("div");
          div.textContent = text;
          return div.innerHTML;
        }
      };
    }
  });

  // src/controllers/SupplierController.ts
  var SupplierController;
  var init_SupplierController = __esm({
    "src/controllers/SupplierController.ts"() {
      "use strict";
      init_SupplierView();
      SupplierController = class {
        view;
        api;
        constructor(api) {
          this.api = api;
          this.view = new SupplierView(
            (data) => this.handleSave(data),
            (id) => this.handleDelete(id)
          );
          this.loadSuppliers();
        }
        async handleSave(data) {
          const payload = {
            name: data.name,
            contactPerson: data.contactPerson,
            phone: data.phone,
            email: data.email,
            address: data.address
          };
          const result = data.id === null ? await this.api.supplierCreate(payload) : await this.api.supplierUpdate(data.id, payload);
          if (result.success && result.data) {
            const verb = data.id === null ? "ditambahkan" : "diperbarui";
            this.view.resetForm();
            await this.loadSuppliers();
            this.view.highlightRow(result.data.id);
            this.view.showSuccess(`Supplier "${result.data.name}" ${verb}.`);
          } else {
            this.view.showError(result.error ?? "Gagal menyimpan supplier.");
          }
        }
        async handleDelete(id) {
          const result = await this.api.supplierDelete(id);
          if (result.success) {
            await this.loadSuppliers();
            this.view.showSuccess("Supplier dinonaktifkan.");
          } else {
            this.view.showError(result.error ?? "Gagal menghapus supplier.");
          }
        }
        async loadSuppliers() {
          const result = await this.api.supplierGetAll();
          if (result.success && result.data) {
            this.view.renderSuppliers(result.data);
          } else {
            this.view.showError(result.error ?? "Gagal memuat supplier.");
          }
        }
      };
    }
  });

  // src/views/InventoryView.ts
  var InventoryView;
  var init_InventoryView = __esm({
    "src/views/InventoryView.ts"() {
      "use strict";
      init_datetime();
      InventoryView = class {
        messageDiv;
        // Low stock
        lowStockBody;
        // Form pembelian
        purchaseContainer;
        purchaseForm;
        supplierSelect;
        itemsContainer;
        totalSpan;
        // Riwayat
        purchaseBody;
        movementBody;
        movementProductFilter;
        movementTypeFilter;
        // Dialog penyesuaian
        adjustDialog;
        adjustForm;
        adjustMessageDiv;
        // Data produk terakhir — untuk membuat option & prefill dialog
        products = [];
        onCreatePurchase;
        onAdjust;
        onFilterMovements;
        constructor(onCreatePurchase, onAdjust, onFilterMovements) {
          this.onCreatePurchase = onCreatePurchase;
          this.onAdjust = onAdjust;
          this.onFilterMovements = onFilterMovements;
          this.messageDiv = document.querySelector("#inventory-message");
          this.lowStockBody = document.querySelector("#low-stock-table-body");
          this.purchaseContainer = document.querySelector("#purchase-form-container");
          this.purchaseForm = document.querySelector("#purchase-form");
          this.supplierSelect = document.querySelector("#purchase-supplier");
          this.itemsContainer = document.querySelector("#purchase-items");
          this.totalSpan = document.querySelector("#purchase-total");
          this.purchaseBody = document.querySelector("#purchase-table-body");
          this.movementBody = document.querySelector("#movement-table-body");
          this.movementProductFilter = document.querySelector("#movement-product-filter");
          this.movementTypeFilter = document.querySelector("#movement-type-filter");
          this.adjustDialog = document.querySelector("#adjust-dialog");
          this.adjustForm = document.querySelector("#adjust-form");
          this.adjustMessageDiv = document.querySelector("#adjust-message");
          this.purchaseForm.addEventListener("submit", (e) => this.handlePurchaseSubmit(e));
          this.purchaseForm.addEventListener("reset", () => {
            this.itemsContainer.innerHTML = "";
            this.addItemRow();
            this.updateTotal();
          });
          document.querySelector("#btn-add-item").addEventListener("click", () => this.addItemRow());
          this.itemsContainer.addEventListener("input", () => this.updateTotal());
          this.itemsContainer.addEventListener("change", () => this.updateTotal());
          const applyFilter = () => this.onFilterMovements({
            productId: Number(this.movementProductFilter.value) || 0,
            type: this.movementTypeFilter.value
          });
          this.movementProductFilter.addEventListener("change", applyFilter);
          this.movementTypeFilter.addEventListener("change", applyFilter);
          this.adjustForm.addEventListener("submit", (e) => this.handleAdjustSubmit(e));
          document.querySelector("#btn-adjust-cancel").addEventListener("click", () => {
            this.closeAdjustDialog();
          });
          this.addItemRow();
        }
        // ==================== RENDER OPTIONS ====================
        renderSupplierOptions(suppliers) {
          this.supplierSelect.innerHTML = '<option value="">-- Pilih Supplier --</option>' + suppliers.map((s) => `<option value="${s.id}">${this.escapeHtml(s.name)}</option>`).join("");
        }
        renderProductOptions(products) {
          this.products = products;
          this.movementProductFilter.innerHTML = '<option value="">Semua Produk</option>' + products.map((p) => `<option value="${p.id}">${this.escapeHtml(p.name)}</option>`).join("");
          this.itemsContainer.querySelectorAll(".item-product").forEach((select) => {
            const selected = select.value;
            select.innerHTML = this.productOptionsHtml();
            select.value = selected;
          });
        }
        // ==================== LOW STOCK ====================
        renderLowStock(products) {
          if (products.length === 0) {
            this.lowStockBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center;">
                        \u2705 Semua produk di atas batas minimum stok
                    </td>
                </tr>
            `;
            return;
          }
          this.lowStockBody.innerHTML = products.map((p) => `
            <tr data-product-id="${p.id}">
                <td><code>${this.escapeHtml(p.sku)}</code></td>
                <td>${this.escapeHtml(p.name)}</td>
                <td><mark>${p.stock}</mark></td>
                <td>${p.minStock}</td>
                <td>
                    <div class="grid" style="gap: 0.5rem;">
                        <button class="btn-restock outline" data-id="${p.id}">
                            Restock
                        </button>
                        <button class="btn-adjust outline secondary" data-id="${p.id}">
                            Sesuaikan
                        </button>
                    </div>
                </td>
            </tr>
        `).join("");
          this.lowStockBody.querySelectorAll(".btn-restock").forEach((btn) => {
            btn.addEventListener("click", (e) => {
              const id = Number(e.currentTarget.dataset.id);
              this.openPurchaseFormFor(id);
            });
          });
          this.lowStockBody.querySelectorAll(".btn-adjust").forEach((btn) => {
            btn.addEventListener("click", (e) => {
              const id = Number(e.currentTarget.dataset.id);
              const product = this.products.find((p) => p.id === id);
              if (product) {
                this.openAdjustDialog(product);
              }
            });
          });
        }
        // ==================== B.6: STOCK VALUATION ====================
        renderValuation(valuation) {
          const totalEl = document.querySelector("#valuation-total");
          const summaryEl = document.querySelector("#valuation-summary");
          const body = document.querySelector("#valuation-table-body");
          if (!totalEl || !summaryEl || !body) return;
          totalEl.textContent = `Rp ${valuation.totalValue.toLocaleString("id-ID")}`;
          summaryEl.textContent = `${valuation.productCount} produk aktif, ${valuation.totalUnits.toLocaleString("id-ID")} unit`;
          if (valuation.categories.length === 0) {
            body.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center;">
                        Belum ada produk aktif
                    </td>
                </tr>
            `;
            return;
          }
          body.innerHTML = valuation.categories.map((c) => `
            <tr>
                <td>${this.escapeHtml(c.categoryName)}</td>
                <td>${c.productCount}</td>
                <td>${c.totalUnits.toLocaleString("id-ID")}</td>
                <td>Rp ${c.totalValue.toLocaleString("id-ID")}</td>
            </tr>
        `).join("");
        }
        // ==================== RIWAYAT PEMBELIAN ====================
        renderPurchases(purchases) {
          if (purchases.length === 0) {
            this.purchaseBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center;">
                        Belum ada pembelian
                    </td>
                </tr>
            `;
            return;
          }
          this.purchaseBody.innerHTML = purchases.map((p) => {
            const itemsText = p.items.map((item) => `${this.escapeHtml(item.productName)} \xD7${item.quantity}`).join(", ");
            return `
                <tr>
                    <td><code>${this.escapeHtml(p.code)}</code></td>
                    <td>${formatDateTimeJakarta(p.purchaseDate)}</td>
                    <td>${p.supplierName ? this.escapeHtml(p.supplierName) : `#${p.supplierId}`}</td>
                    <td>${itemsText}</td>
                    <td>${p.totalQuantity}</td>
                    <td>Rp ${p.totalCost.toLocaleString("id-ID")}</td>
                    <td>${this.escapeHtml(p.note || "-")}</td>
                </tr>
            `;
          }).join("");
        }
        // ==================== LEDGER PERGERAKAN STOK ====================
        renderMovements(movements) {
          if (movements.length === 0) {
            this.movementBody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align: center;">
                        Belum ada pergerakan stok
                    </td>
                </tr>
            `;
            return;
          }
          this.movementBody.innerHTML = movements.map((m) => {
            const sign = m.quantityChange > 0 ? "+" : "";
            const change = `${sign}${m.quantityChange}`;
            const reference = m.referenceCode ? `${m.referenceType} (${this.escapeHtml(m.referenceCode)})` : m.referenceType;
            return `
                <tr>
                    <td>${formatDateTimeJakarta(m.createdAt)}</td>
                    <td>${m.productName ? this.escapeHtml(m.productName) : `#${m.productId}`}</td>
                    <td>${this.movementBadge(m.movementType)}</td>
                    <td>${m.quantityChange > 0 ? `<ins>${change}</ins>` : `<del>${change}</del>`}</td>
                    <td>${m.stockBefore} \u2192 ${m.stockAfter}</td>
                    <td>${reference}</td>
                    <td>${m.userName ? this.escapeHtml(m.userName) : "-"}</td>
                    <td>${this.escapeHtml(m.note || "-")}</td>
                </tr>
            `;
          }).join("");
        }
        // ==================== FORM PEMBELIAN ====================
        /** Buka form pembelian dengan satu item produk sudah terpilih (tombol Restock). */
        openPurchaseFormFor(productId) {
          this.purchaseContainer.open = true;
          const selects = Array.from(
            this.itemsContainer.querySelectorAll(".item-product")
          );
          const existingRow = selects.find((select) => select.value === String(productId));
          if (existingRow) {
            existingRow.closest(".purchase-item-row")?.querySelector(".item-qty")?.focus();
            this.purchaseForm.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
          }
          const emptyRow = selects.find((select) => select.value === "");
          if (emptyRow) {
            emptyRow.value = String(productId);
          } else {
            this.addItemRow(productId);
          }
          this.purchaseForm.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        resetPurchaseForm() {
          this.purchaseForm.reset();
          this.itemsContainer.innerHTML = "";
          this.addItemRow();
          this.updateTotal();
        }
        // ==================== DIALOG PENYESUAIAN ====================
        openAdjustDialog(product) {
          const el = this.adjustForm.elements;
          el.namedItem("productId").value = String(product.id);
          el.namedItem("productName").value = `${product.name} (${product.sku})`;
          el.namedItem("currentStock").value = String(product.stock);
          el.namedItem("newStock").value = String(product.stock);
          el.namedItem("note").value = "";
          this.adjustMessageDiv.style.display = "none";
          this.adjustDialog.showModal();
        }
        closeAdjustDialog() {
          this.adjustDialog.close();
        }
        /** Pesan error di DALAM dialog penyesuaian (dialog tetap terbuka). */
        showAdjustError(message) {
          this.adjustMessageDiv.textContent = message;
          this.adjustMessageDiv.style.display = "block";
          this.adjustMessageDiv.style.color = "var(--pico-color-red-500, red)";
        }
        // ==================== PESAN ====================
        showSuccess(message) {
          this.messageDiv.textContent = message;
          this.messageDiv.style.display = "block";
          this.messageDiv.setAttribute("role", "alert");
          setTimeout(() => {
            this.messageDiv.style.display = "none";
          }, 3e3);
        }
        showError(message) {
          this.messageDiv.textContent = message;
          this.messageDiv.style.display = "block";
          this.messageDiv.style.color = "var(--pico-color-red-500, red)";
          setTimeout(() => {
            this.messageDiv.style.display = "none";
            this.messageDiv.style.color = "";
          }, 5e3);
        }
        // ==================== PRIVATE METHODS ====================
        addItemRow(preselectProductId) {
          const row = document.createElement("div");
          row.className = "grid purchase-item-row";
          row.innerHTML = `
            <select class="item-product" required aria-label="Produk">
                ${this.productOptionsHtml()}
            </select>
            <input type="number" class="item-qty" required min="1" placeholder="Qty" aria-label="Jumlah">
            <input type="number" class="item-cost" required min="0" placeholder="Harga beli/unit" aria-label="Harga beli per unit">
            <button type="button" class="btn-remove-item outline secondary">\u2715</button>
        `;
          row.querySelector(".btn-remove-item").addEventListener("click", () => {
            row.remove();
            this.updateTotal();
          });
          if (preselectProductId) {
            row.querySelector(".item-product").value = String(preselectProductId);
          }
          this.itemsContainer.appendChild(row);
        }
        productOptionsHtml() {
          return '<option value="">-- Pilih Produk --</option>' + this.products.map(
            (p) => `<option value="${p.id}">${this.escapeHtml(p.name)} (stok: ${p.stock})</option>`
          ).join("");
        }
        updateTotal() {
          let total = 0;
          this.itemsContainer.querySelectorAll(".purchase-item-row").forEach((row) => {
            const qty = Number(row.querySelector(".item-qty").value) || 0;
            const cost = Number(row.querySelector(".item-cost").value) || 0;
            total += qty * cost;
          });
          this.totalSpan.textContent = `Rp ${total.toLocaleString("id-ID")}`;
        }
        handlePurchaseSubmit(e) {
          e.preventDefault();
          const items = [];
          this.itemsContainer.querySelectorAll(".purchase-item-row").forEach((row) => {
            const productId = Number(row.querySelector(".item-product").value);
            const quantity = Number(row.querySelector(".item-qty").value);
            const unitCost = Number(row.querySelector(".item-cost").value);
            if (productId > 0) {
              items.push({ productId, quantity, unitCost });
            }
          });
          const formData = new FormData(this.purchaseForm);
          this.onCreatePurchase({
            supplierId: Number(formData.get("supplierId")),
            items,
            note: formData.get("note") ?? ""
          });
        }
        handleAdjustSubmit(e) {
          e.preventDefault();
          const el = this.adjustForm.elements;
          this.onAdjust({
            productId: Number(el.namedItem("productId").value),
            newStock: Number(el.namedItem("newStock").value),
            note: el.namedItem("note").value
          });
        }
        movementBadge(type) {
          switch (type) {
            case "IN":
              return "\u{1F7E2} IN";
            case "OUT":
              return "\u{1F534} OUT";
            case "ADJUSTMENT":
              return "\u{1F7E1} ADJ";
            default:
              return type;
          }
        }
        escapeHtml(text) {
          const div = document.createElement("div");
          div.textContent = text;
          return div.innerHTML;
        }
      };
    }
  });

  // src/controllers/InventoryController.ts
  var InventoryController;
  var init_InventoryController = __esm({
    "src/controllers/InventoryController.ts"() {
      "use strict";
      init_InventoryView();
      init_session();
      InventoryController = class {
        view;
        api;
        // State filter ledger
        movementFilter = { productId: 0, type: "" };
        constructor(api) {
          this.api = api;
          this.view = new InventoryView(
            (data) => this.handleCreatePurchase(data),
            (data) => this.handleAdjust(data),
            (filter) => {
              this.movementFilter = filter;
              this.loadMovements();
            }
          );
          this.loadAll();
        }
        async loadAll() {
          await Promise.all([
            this.loadProducts(),
            this.loadSuppliers(),
            this.loadLowStock(),
            this.loadPurchases(),
            this.loadMovements(),
            this.loadValuation()
          ]);
        }
        async handleCreatePurchase(data) {
          const user = getCurrentUser();
          if (!user) {
            this.view.showError("Sesi berakhir \u2014 silakan login ulang.");
            return;
          }
          const result = await this.api.purchaseCreate({
            userId: user.id,
            supplierId: data.supplierId,
            items: data.items,
            note: data.note
          });
          if (result.success && result.data) {
            this.view.resetPurchaseForm();
            await this.loadAll();
            this.view.showSuccess(
              `Pembelian ${result.data.code} tersimpan \u2014 ${result.data.totalQuantity} unit masuk ke stok.`
            );
          } else {
            this.view.showError(result.error ?? "Gagal menyimpan pembelian.");
          }
        }
        async handleAdjust(data) {
          const user = getCurrentUser();
          if (!user) {
            this.view.showAdjustError("Sesi berakhir \u2014 silakan login ulang.");
            return;
          }
          const result = await this.api.inventoryAdjust({
            userId: user.id,
            productId: data.productId,
            newStock: data.newStock,
            note: data.note
          });
          if (result.success && result.data) {
            this.view.closeAdjustDialog();
            await this.loadAll();
            this.view.showSuccess(
              `Stok disesuaikan: ${result.data.stockBefore} \u2192 ${result.data.stockAfter}.`
            );
          } else {
            this.view.showAdjustError(result.error ?? "Gagal menyesuaikan stok.");
          }
        }
        async loadProducts() {
          const result = await this.api.productGetAll();
          if (result.success && result.data) {
            this.view.renderProductOptions(result.data);
          }
        }
        async loadSuppliers() {
          const result = await this.api.supplierGetAll();
          if (result.success && result.data) {
            this.view.renderSupplierOptions(result.data);
          }
        }
        async loadLowStock() {
          const result = await this.api.inventoryLowStock();
          if (result.success && result.data) {
            this.view.renderLowStock(result.data);
          } else {
            this.view.showError(result.error ?? "Gagal memuat daftar low stock.");
          }
        }
        async loadPurchases() {
          const result = await this.api.purchaseGetAll();
          if (result.success && result.data) {
            this.view.renderPurchases(result.data);
          } else {
            this.view.showError(result.error ?? "Gagal memuat riwayat pembelian.");
          }
        }
        async loadValuation() {
          const result = await this.api.inventoryValuation();
          if (result.success && result.data) {
            this.view.renderValuation(result.data);
          } else {
            this.view.showError(result.error ?? "Gagal memuat nilai inventori.");
          }
        }
        async loadMovements() {
          const result = await this.api.stockMovementGetAll({
            productId: this.movementFilter.productId,
            type: this.movementFilter.type,
            limit: 100
          });
          if (result.success && result.data) {
            this.view.renderMovements(result.data);
          } else {
            this.view.showError(result.error ?? "Gagal memuat pergerakan stok.");
          }
        }
      };
    }
  });

  // src/renderer.ts
  var require_renderer = __commonJS({
    "src/renderer.ts"() {
      init_BrowserAPI();
      init_ProductController();
      init_DashboardController();
      init_CategoryController();
      init_TransactionController();
      init_ReportController();
      init_UserController();
      init_SupplierController();
      init_InventoryController();
      init_session();
      var App = class _App {
        mainContent;
        navLinks;
        api = new BrowserAPI();
        static THEME_KEY = "mini-pos-theme";
        constructor() {
          this.mainContent = document.querySelector("#main-content");
          this.navLinks = document.querySelectorAll("[data-page]");
          this.bindNavigation();
          this.bindThemeToggle();
          this.restoreTheme();
          this.bindLogout();
          if (getCurrentUser()) {
            this.showApp();
            this.loadPage("dashboard");
          } else {
            this.showLogin();
          }
        }
        // ==================== AUTH ====================
        /** Sembunyikan sidebar & tampilkan halaman login (layout 1 kolom, card di tengah). */
        showLogin() {
          document.querySelector(".sidebar").style.display = "none";
          document.querySelector(".app-layout").classList.add("login-mode");
          void this.loadPage("login");
        }
        /** Tampilkan aplikasi setelah login (sidebar + info user + menu admin). */
        showApp() {
          const user = getCurrentUser();
          if (!user) return;
          document.querySelector(".sidebar").style.display = "";
          document.querySelector(".app-layout").classList.remove("login-mode");
          const userInfo = document.querySelector("#user-info");
          if (userInfo) {
            userInfo.textContent = `${user.role === "ADMIN" ? "Admin" : "Kasir"}: ${user.fullName}`;
          }
          const navUsers = document.querySelector("#nav-users");
          if (navUsers) {
            navUsers.style.display = user.role === "ADMIN" ? "" : "none";
          }
        }
        initLoginPage() {
          const form = document.querySelector("#login-form");
          if (!form) return;
          form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const username = document.querySelector("#login-username").value;
            const password = document.querySelector("#login-password").value;
            const messageEl = document.querySelector("#login-message");
            const result = await this.api.authLogin(username, password);
            if (result.success && result.data) {
              setCurrentUser(result.data);
              this.showApp();
              void this.loadPage("dashboard");
            } else {
              messageEl.textContent = result.error ?? "Login gagal.";
              messageEl.style.display = "block";
            }
          });
        }
        bindLogout() {
          document.querySelector("#btn-logout")?.addEventListener("click", (e) => {
            e.preventDefault();
            clearCurrentUser();
            this.showLogin();
          });
        }
        // ==================== NAVIGATION ====================
        bindNavigation() {
          this.navLinks.forEach((link) => {
            link.addEventListener("click", (e) => {
              e.preventDefault();
              const target = e.currentTarget;
              const page = target.dataset.page;
              if (!page) return;
              this.navLinks.forEach((l) => l.classList.remove("active"));
              target.classList.add("active");
              this.loadPage(page);
            });
          });
        }
        async loadPage(page) {
          let html;
          try {
            const response = await fetch(`/pages/${page}.html`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            html = await response.text();
          } catch {
            html = `
                <section class="placeholder-panel">
                    <hgroup>
                        <h2>Segera Hadir</h2>
                        <p>Halaman "${page}" belum tersedia \u2014 akan dibuat di praktikum berikutnya.</p>
                    </hgroup>
                </section>
            `;
          }
          this.mainContent.innerHTML = html;
          this.playEnterAnimation();
          this.initPage(page);
        }
        /** Animasi fade-in setiap kali halaman berganti. */
        playEnterAnimation() {
          this.mainContent.classList.remove("page-enter");
          void this.mainContent.offsetWidth;
          this.mainContent.classList.add("page-enter");
        }
        initPage(page) {
          switch (page) {
            case "dashboard":
              new DashboardController(this.api);
              break;
            case "products":
              new ProductController(this.api);
              break;
            case "categories":
              new CategoryController(this.api);
              break;
            case "transactions":
              new TransactionController(this.api);
              break;
            case "suppliers":
              new SupplierController(this.api);
              break;
            case "inventory":
              new InventoryController(this.api);
              break;
            case "reports":
              new ReportController(this.api);
              break;
            case "users":
              if (getCurrentUser()?.role === "ADMIN") {
                new UserController(this.api);
              }
              break;
            case "login":
              this.initLoginPage();
              break;
          }
        }
        // ==================== DARK MODE ====================
        bindThemeToggle() {
          const btnTheme = document.querySelector("#btn-theme");
          if (!btnTheme) return;
          btnTheme.addEventListener("click", (e) => {
            e.preventDefault();
            const html = document.documentElement;
            const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
            html.setAttribute("data-theme", next);
            localStorage.setItem(_App.THEME_KEY, next);
            this.updateThemeLabel();
          });
        }
        restoreTheme() {
          const saved = localStorage.getItem(_App.THEME_KEY);
          if (saved === "dark" || saved === "light") {
            document.documentElement.setAttribute("data-theme", saved);
          }
          this.updateThemeLabel();
        }
        updateThemeLabel() {
          const btnTheme = document.querySelector("#btn-theme");
          if (!btnTheme) return;
          const isDark = document.documentElement.getAttribute("data-theme") === "dark";
          btnTheme.textContent = isDark ? "\u2600\uFE0F Light Mode" : "\u{1F319} Dark Mode";
        }
      };
      new App();
    }
  });
  require_renderer();
})();
