// Menggantikan 'HASH_DUMMY' di tabel users dengan hash bcrypt sungguhan.
// Jalankan SEKALI setiap habis schema.sql + seed.sql dijalankan ulang:
//   node scripts/set-password-awal.js
import bcrypt from "bcryptjs";
import { pool } from "../db.js";

const AKUN = [
  { email: "admin@gmail.com", password: "admin123" },
  { email: "hirono@gmail.com", password: "hirono123" },
  { email: "sari@gmail.com", password: "sari123" },
  { email: "budi@gmail.com", password: "budi123" },
];

for (const a of AKUN) {
  const hash = await bcrypt.hash(a.password, 10);
  const hasil = await pool.query("UPDATE users SET password_hash = $1 WHERE email = $2", [hash, a.email]);
  console.log(`${a.email}: ${hasil.rowCount === 1 ? "password diatur" : "tidak ditemukan (dilewati)"}`);
}
// Semua user lain yang masih HASH_DUMMY (user tambahan dari seed) diberi password default
const hashDefault = await bcrypt.hash("password123", 10);
const sisa = await pool.query("UPDATE users SET password_hash = $1 WHERE password_hash = 'HASH_DUMMY'", [hashDefault]);
console.log(`${sisa.rowCount} user lain diberi password default: password123`);

await pool.end();