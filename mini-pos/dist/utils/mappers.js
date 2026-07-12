"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dtoToTransaction = dtoToTransaction;
const Transaction_1 = require("../models/Transaction");
/**
 * Mapper DTO → Model untuk frontend.
 *
 * Backend mengirim TransactionDTO (plain JSON); view seperti ReceiptView,
 * ReportView, dan SalesReport bekerja dengan class Transaction (punya
 * getter + Date object). Mapper ini menjembatani keduanya.
 */
function dtoToTransaction(dto) {
    return new Transaction_1.Transaction(dto.id, dto.code, dto.userId, dto.items, dto.totalAmount, dto.paymentMethod, dto.status, new Date(dto.transactionDate));
}
//# sourceMappingURL=mappers.js.map