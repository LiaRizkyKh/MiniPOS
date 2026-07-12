import { Transaction } from "../models/Transaction";
import { TransactionDTO } from "../types/dto";
/**
 * Mapper DTO → Model untuk frontend.
 *
 * Backend mengirim TransactionDTO (plain JSON); view seperti ReceiptView,
 * ReportView, dan SalesReport bekerja dengan class Transaction (punya
 * getter + Date object). Mapper ini menjembatani keduanya.
 */
export declare function dtoToTransaction(dto: TransactionDTO): Transaction;
//# sourceMappingURL=mappers.d.ts.map