import { Transaction } from "../models/Transaction";
import { TransactionDTO } from "../types/dto";

/**
 * Mapper DTO → Model untuk frontend.
 *
 * Backend mengirim TransactionDTO (plain JSON); view seperti ReceiptView,
 * ReportView, dan SalesReport bekerja dengan class Transaction (punya
 * getter + Date object). Mapper ini menjembatani keduanya.
 */
export function dtoToTransaction(dto: TransactionDTO): Transaction {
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
