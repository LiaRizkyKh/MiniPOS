"use strict";
/**
 * Utilitas tanggal/waktu — satu sumber kebenaran zona waktu aplikasi.
 *
 * Masalah yang diselesaikan:
 * 1. SQLite `datetime('now')` menyimpan waktu dalam UTC berformat
 *    "YYYY-MM-DD HH:MM:SS" (tanpa penanda zona). `new Date(...)` JavaScript
 *    menafsirkan format itu secara AMBIGU (kadang lokal, kadang UTC) —
 *    parseDbDate() menghilangkan ambiguitas dengan menandainya eksplisit UTC.
 * 2. Tampilan jam harus SELALU Asia/Jakarta (WIB), apa pun zona waktu
 *    mesin/browser — formatDateTimeJakarta() & jakartaDateString().
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.JAKARTA_TZ = void 0;
exports.parseDbDate = parseDbDate;
exports.formatDateTimeJakarta = formatDateTimeJakarta;
exports.jakartaDateString = jakartaDateString;
exports.JAKARTA_TZ = "Asia/Jakarta";
/**
 * Parse teks datetime dari SQLite (UTC, "YYYY-MM-DD HH:MM:SS")
 * menjadi Date dengan instant yang benar.
 */
function parseDbDate(value) {
    if (!value)
        return new Date();
    // Sudah format ISO ber-zona (mis. "...T...Z") → parse apa adanya
    if (value.includes("T"))
        return new Date(value);
    return new Date(value.replace(" ", "T") + "Z");
}
/** Format tanggal + jam dalam WIB, mis. "12/7/2026, 18.09.05". */
function formatDateTimeJakarta(value) {
    const date = typeof value === "string" ? new Date(value) : value;
    return date.toLocaleString("id-ID", { timeZone: exports.JAKARTA_TZ });
}
/** Tanggal "YYYY-MM-DD" menurut kalender WIB (untuk filter/label harian). */
function jakartaDateString(value = new Date()) {
    // en-CA menghasilkan format YYYY-MM-DD
    return value.toLocaleDateString("en-CA", { timeZone: exports.JAKARTA_TZ });
}
//# sourceMappingURL=datetime.js.map