/**
 * main.ts — utility CLI untuk inisialisasi database (npm run db:init).
 *
 * Catatan: ProductController dkk sekarang ada di src/controllers/
 * (kode frontend, dibundel esbuild ke dist/renderer.bundle.js).
 * Entry point backend adalah src/server.ts (npm run dev:server).
 */
import { DatabaseConnection } from "./database/connection";

DatabaseConnection.initialize();
DatabaseConnection.close();
console.log("Database pos.db siap dipakai. Jalankan: npm run dev:server");
