export declare class AppError extends Error {
    statusCode: number;
    constructor(message: string, statusCode?: number);
}
export declare class NotFoundError extends AppError {
    constructor(message: string);
}
export declare class ValidationError extends AppError {
    constructor(message: string);
}
export declare class DatabaseError extends AppError {
    originalError?: Error | undefined;
    constructor(message: string, originalError?: Error | undefined);
}
//# sourceMappingURL=AppError.d.ts.map