"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * main.ts — utility CLI untuk inisialisasi database (npm run db:init).
 *
 * Catatan: ProductController dkk sekarang ada di src/controllers/
 * (kode frontend, dibundel esbuild ke dist/renderer.bundle.js).
 * Entry point backend adalah src/server.ts (npm run dev:server).
 */
const connection_1 = require("./database/connection");
connection_1.DatabaseConnection.initialize();
connection_1.DatabaseConnection.close();
console.log("Database pos.db siap dipakai. Jalankan: npm run dev:server");
//# sourceMappingURL=main.js.map