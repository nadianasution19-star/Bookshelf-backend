import "dotenv/config";
import pg from "pg";

const wajib = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"];
const kurang = wajib.filter((k) => !process.env[k]);
if (kurang.length > 0) {
  console.error(`Variabel belum diisi di .env: ${kurang.join(", ")} (lihat .env.example).`);
}

export const pool = new pg.Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: { rejectUnauthorized: false }, // Supabase mewajibkan koneksi SSL
});

// Semua koneksi memakai zona waktu WIB, supaya "bulan ini" dihitung sesuai waktu Indonesia
pool.on("connect", (client) => client.query("SET TIME ZONE 'Asia/Jakarta'"));