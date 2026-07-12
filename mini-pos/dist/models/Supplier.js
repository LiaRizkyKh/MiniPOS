"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Supplier = void 0;
const BaseModel_1 = require("./BaseModel");
/**
 * Supplier — pemasok barang (Topik B: Modul Inventory & Supplier).
 * Pola sama dengan Category/Product: private field + getter/setter tervalidasi.
 */
class Supplier extends BaseModel_1.BaseModel {
    _name;
    _contactPerson;
    _phone;
    _email;
    _address;
    _isActive = true;
    constructor(id, name, phone, contactPerson = "", email = "", address = "") {
        super(id);
        if (!name || name.trim().length === 0)
            throw new Error("Nama supplier tidak boleh kosong");
        if (!phone || phone.trim().length === 0)
            throw new Error("Telepon supplier tidak boleh kosong");
        this._name = name.trim();
        this._phone = phone.trim();
        this._contactPerson = contactPerson.trim();
        this._email = email.trim();
        this._address = address.trim();
    }
    // Getter
    get name() { return this._name; }
    get contactPerson() { return this._contactPerson; }
    get phone() { return this._phone; }
    get email() { return this._email; }
    get address() { return this._address; }
    get isActive() { return this._isActive; }
    // Setter dengan validasi
    set name(value) {
        if (!value || value.trim().length === 0)
            throw new Error("Nama supplier tidak boleh kosong");
        this._name = value.trim();
    }
    set phone(value) {
        if (!value || value.trim().length === 0)
            throw new Error("Telepon supplier tidak boleh kosong");
        this._phone = value.trim();
    }
    set contactPerson(value) { this._contactPerson = value.trim(); }
    set email(value) { this._email = value.trim(); }
    set address(value) { this._address = value.trim(); }
    deactivate() {
        this._isActive = false;
    }
    activate() {
        this._isActive = true;
    }
    toString() {
        return `[Supplier#${this.id}] ${this._name} (${this._phone})`;
    }
}
exports.Supplier = Supplier;
//# sourceMappingURL=Supplier.js.map