import { BaseModel } from "./BaseModel";
/**
 * Supplier — pemasok barang (Topik B: Modul Inventory & Supplier).
 * Pola sama dengan Category/Product: private field + getter/setter tervalidasi.
 */
export declare class Supplier extends BaseModel {
    private _name;
    private _contactPerson;
    private _phone;
    private _email;
    private _address;
    private _isActive;
    constructor(id: number, name: string, phone: string, contactPerson?: string, email?: string, address?: string);
    get name(): string;
    get contactPerson(): string;
    get phone(): string;
    get email(): string;
    get address(): string;
    get isActive(): boolean;
    set name(value: string);
    set phone(value: string);
    set contactPerson(value: string);
    set email(value: string);
    set address(value: string);
    deactivate(): void;
    activate(): void;
    toString(): string;
}
//# sourceMappingURL=Supplier.d.ts.map