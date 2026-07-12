import { BaseModel } from "./BaseModel";
export declare class Category extends BaseModel {
    private _name;
    private _description;
    constructor(id: number, name: string, description?: string);
    get name(): string;
    get description(): string;
    set name(value: string);
    set description(value: string);
    toString(): string;
}
//# sourceMappingURL=Category.d.ts.map