import { Router } from "express";
import { pool } from "../db.js";
import { verifyToken, requireAdmin } from "../middleware/auth.js";

const router = Router();
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

// Semua endpoint di file ini khusus admin: verifyToken dulu, lalu requireAdmin
const khususAdmin = [verifyToken, requireAdmin];

// GET /api/dashboard/tren-bulanan
// Pesanan dan omzet 3 bulan terakhir (bulan ini + 2 bulan sebelumnya).
// Bulan tanpa pesanan tetap muncul dengan nilai 0. Pesanan Dibatalkan tidak dihitung.
router.get("/tren-bulanan", khususAdmin, async (req, res, next) => {
  try {
    const hasil = await pool.query(`
      SELECT to_char(m.bulan, 'YYYY-MM') AS bulan,
             COUNT(o.id_order)           AS jumlah_pesanan,
             COALESCE(SUM(o.total_harga), 0) AS omzet
      FROM generate_series(
             date_trunc('month', localtimestamp) - interval '2 months',
             date_trunc('month', localtimestamp),
             interval '1 month'
           ) AS m(bulan)
      LEFT JOIN orders o
             ON date_trunc('month', o.tanggal) = m.bulan
            AND o.status <> 'Dibatalkan'
      GROUP BY m.bulan
      ORDER BY m.bulan
    `);

    res.json(
      hasil.rows.map((r) => ({
        bulan: r.bulan,
        label: BULAN[Number(r.bulan.slice(5, 7)) - 1],
        jumlah_pesanan: Number(r.jumlah_pesanan),
        omzet: Number(r.omzet),
      }))
    );
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/pelanggan-baru
// Jumlah customer yang mendaftar pada bulan berjalan
router.get("/pelanggan-baru", khususAdmin, async (req, res, next) => {
  try {
    const hasil = await pool.query(`
      SELECT COUNT(*) AS pelanggan_baru
      FROM users
      WHERE user_privilege = 'customer'
        AND to_char(created_at, 'YYYY-MM') = to_char(now(), 'YYYY-MM')
    `);
    res.json({ pelanggan_baru: Number(hasil.rows[0].pelanggan_baru) });
  } catch (err) {
    next(err);
  }
});

export default router;
