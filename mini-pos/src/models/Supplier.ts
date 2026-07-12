import { BaseModel } from "./BaseModel";

/**
 * Supplier — pemasok barang (Topik B: Modul Inventory & Supplier).
 * Pola sama dengan Category/Product: private field + getter/setter tervalidasi.
 */
export class Supplier extends BaseModel {
    private _name: string;
    private _contactPerson: string;
    private _phone: string;
    private _email: string;
    private _address: string;
    private _isActive: boolean = true;

    constructor(
        id: number,
        name: string,
        phone: string,
        contactPerson: string = "",
        email: string = "",
        address: string = ""
    ) {
        super(id);
        if (!name || name.trim().length === 0) throw new Error("Nama supplier tidak boleh kosong");
        if (!phone || phone.trim().length === 0) throw new Error("Telepon supplier tidak boleh kosong");

        this._name = name.trim();
        this._phone = phone.trim();
        this._contactPerson = contactPerson.trim();
        this._email = email.trim();
        this._address = address.trim();
    }

    // Getter
    get name(): string { return this._name }
    get contactPerson(): string { return this._contactPerson }
    get phone(): string { return this._phone }
    get email(): string { return this._email }
    get address(): string { return this._address }
    get isActive(): boolean { return this._isActive }

    // Setter dengan validasi
    set name(value: string) {
        if (!value || value.trim().length === 0) throw new Error("Nama supplier tidak boleh kosong");
        this._name = value.trim();
    }

    set phone(value: string) {
        if (!value || value.trim().length === 0) throw new Error("Telepon supplier tidak boleh kosong");
        this._phone = value.trim();
    }

    set contactPerson(value: string) { this._contactPerson = value.trim(); }
    set email(value: string) { this._email = value.trim(); }
    set address(value: string) { this._address = value.trim(); }

    deactivate(): void {
        this._isActive = false;
    }

    activate(): void {
        this._isActive = true;
    }

    override toString(): string {
        return `[Supplier#${this.id}] ${this._name} (${this._phone})`;
    }
}
