import { Router } from "express";
import { pool } from "../db.js";
import { verifyToken, requireAdmin } from "../middleware/auth.js";

const router = Router();

//endpoint di file ini khusus admin
const khususAdmin = [verifyToken, requireAdmin];

// GET /api/dashboard/wishlist-terbanyak
// 5 buku yang paling banyak masuk wishlist pelanggan (Performance)
router.get("/wishlist-terbanyak", khususAdmin, async (req, res, next) => {
  try {
    const hasil = await pool.query(`
      SELECT b.id, b.judul, b.penulis, c.nama_kategori,
             COUNT(w.id_wishlist) AS jumlah_wishlist
      FROM wishlists w
      JOIN books b ON b.id = w.book_id
      LEFT JOIN categories c ON c.id = b.kategori_id
      GROUP BY b.id, b.judul, b.penulis, c.nama_kategori
      ORDER BY jumlah_wishlist DESC, b.judul ASC
      LIMIT 5
    `);
    res.json(hasil.rows.map((r) => ({ ...r, jumlah_wishlist: Number(r.jumlah_wishlist) })));
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/dilihat-jarang-dibeli
// Buku yang sering dilihat tetapi jarang dibeli (views vs terjual).
router.get("/dilihat-jarang-dibeli", khususAdmin, async (req, res, next) => {
  try {
    const hasil = await pool.query(`
      WITH dilihat AS (
        SELECT book_id, COUNT(*) AS jumlah_dilihat
        FROM book_views
        GROUP BY book_id
      ),
      terjual AS (
        SELECT oi.book_id, SUM(oi.jumlah) AS jumlah_terjual
        FROM order_items oi
        JOIN orders o ON o.id_order = oi.order_id
        WHERE o.status <> 'Dibatalkan'
        GROUP BY oi.book_id
      )
      SELECT b.id, b.judul, d.jumlah_dilihat,
             COALESCE(t.jumlah_terjual, 0) AS jumlah_terjual,
             ROUND(COALESCE(t.jumlah_terjual, 0) * 100.0 / d.jumlah_dilihat, 1) AS konversi_persen
      FROM books b
      JOIN dilihat d ON d.book_id = b.id
      LEFT JOIN terjual t ON t.book_id = b.id
      WHERE d.jumlah_dilihat >= 5
      ORDER BY konversi_persen ASC, d.jumlah_dilihat DESC, b.judul ASC
      LIMIT 5
    `);
    res.json(
      hasil.rows.map((r) => ({
        id: r.id,
        judul: r.judul,
        jumlah_dilihat: Number(r.jumlah_dilihat),
        jumlah_terjual: Number(r.jumlah_terjual),
        konversi_persen: Number(r.konversi_persen),
      }))
    );
  } catch (err) {
    next(err);
  }
});

export default router;