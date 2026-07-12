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
export declare const JAKARTA_TZ = "Asia/Jakarta";
/**
 * Parse teks datetime dari SQLite (UTC, "YYYY-MM-DD HH:MM:SS")
 * menjadi Date dengan instant yang benar.
 */
export declare function parseDbDate(value: string): Date;
/** Format tanggal + jam dalam WIB, mis. "12/7/2026, 18.09.05". */
export declare function formatDateTimeJakarta(value: Date | string): string;
/** Tanggal "YYYY-MM-DD" menurut kalender WIB (untuk filter/label harian). */
export declare function jakartaDateString(value?: Date): string;
//# sourceMappingURL=datetime.d.ts.map