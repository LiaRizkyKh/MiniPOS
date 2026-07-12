export declare abstract class BaseModel {
    private _id;
    private _createdAt;
    constructor(id: number);
    get id(): number;
    get createdAt(): Date;
    /**
     * Default toString - bisa di-override oleh subclass.
     * Menggunakan constructor.name untuk mendapatkan nama class secara dinamis.
     */
    toString(): string;
}
//# sourceMappingURL=BaseModel.d.ts.map