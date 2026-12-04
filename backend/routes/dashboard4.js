import { Router } from "express";
import { pool } from "../db.js";
import { verifyToken, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Semua endpoint di file ini khusus admin
const khususAdmin = [verifyToken, requireAdmin];

// GET /api/dashboard/kategori-terlaris (Category)
// Kategori buku yang paling laris: jumlah eksemplar terjual dan omsetnya.
// Pesanan Dibatalkan g dihitung.
router.get("/kategori-terlaris", khususAdmin, async (req, res, next) => {
  try {
    const hasil = await pool.query(`
      SELECT c.id, c.nama_kategori,
             SUM(oi.jumlah)             AS jumlah_terjual,
             SUM(oi.jumlah * oi.harga)  AS omzet
      FROM order_items oi
      JOIN orders o     ON o.id_order = oi.order_id
      JOIN books b      ON b.id = oi.book_id
      JOIN categories c ON c.id = b.kategori_id
      WHERE o.status <> 'Dibatalkan'
      GROUP BY c.id, c.nama_kategori
      ORDER BY jumlah_terjual DESC, omzet DESC, c.nama_kategori ASC
    `);
    res.json(
      hasil.rows.map((r) => ({
        id: r.id,
        nama_kategori: r.nama_kategori,
        jumlah_terjual: Number(r.jumlah_terjual),
        omzet: Number(r.omzet),
      }))
    );
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/buku-terlaris (Performance)
// 5 buku terlaris beserta rating rata-rata dan jumlah ulasannya.
// Terjual dan ulasan dihitung di CTE terpisah supaya baris g saling mengalikan.
router.get("/buku-terlaris", khususAdmin, async (req, res, next) => {
  try {
    const hasil = await pool.query(`
      WITH terjual AS (
        SELECT oi.book_id, SUM(oi.jumlah) AS jumlah_terjual
        FROM order_items oi
        JOIN orders o ON o.id_order = oi.order_id
        WHERE o.status <> 'Dibatalkan'
        GROUP BY oi.book_id
      ),
      ulasan AS (
        SELECT book_id,
               ROUND(AVG(rating), 1) AS rating_rata_rata,
               COUNT(*)              AS jumlah_ulasan
        FROM reviews
        GROUP BY book_id
      )
      SELECT b.id, b.judul, c.nama_kategori, t.jumlah_terjual,
             u.rating_rata_rata, COALESCE(u.jumlah_ulasan, 0) AS jumlah_ulasan
      FROM terjual t
      JOIN books b ON b.id = t.book_id
      LEFT JOIN categories c ON c.id = b.kategori_id
      LEFT JOIN ulasan u ON u.book_id = b.id
      ORDER BY t.jumlah_terjual DESC, b.judul ASC
      LIMIT 5
    `);
    res.json(
      hasil.rows.map((r) => ({
        id: r.id,
        judul: r.judul,
        nama_kategori: r.nama_kategori,
        jumlah_terjual: Number(r.jumlah_terjual),
        // buku tanpa ulasan: null, supaya frontend bisa menampilkan "belum ada ulasan"
        rating_rata_rata: r.rating_rata_rata === null ? null : Number(r.rating_rata_rata),
        jumlah_ulasan: Number(r.jumlah_ulasan),
      }))
    );
  } catch (err) {
    next(err);
  }
});

export default router;