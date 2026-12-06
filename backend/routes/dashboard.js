import { Router } from "express";
import { pool } from "../db.js";
import { verifyToken, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Khusus admin
const khususAdmin = [verifyToken, requireAdmin];

// GET /api/dashboard/omzet-bulan-ini
router.get("/omzet-bulan-ini", khususAdmin, async (req, res, next) => {
  try {
    const hasil = await pool.query(`
      SELECT COALESCE(SUM(total_harga), 0) AS omzet,
             COUNT(*) AS jumlah_pesanan
      FROM orders
      WHERE status <> 'Dibatalkan'
        AND to_char(tanggal, 'YYYY-MM') = to_char(now(), 'YYYY-MM')
    `);
    res.json({
      omzet: Number(hasil.rows[0].omzet),
      jumlah_pesanan: Number(hasil.rows[0].jumlah_pesanan),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/rata-rata-pesanan
router.get("/rata-rata-pesanan", khususAdmin, async (req, res, next) => {
  try {
    const hasil = await pool.query(`
      SELECT COALESCE(ROUND(AVG(total_harga)), 0) AS rata_rata
      FROM orders
      WHERE status <> 'Dibatalkan'
        AND to_char(tanggal, 'YYYY-MM') = to_char(now(), 'YYYY-MM')
    `);
    res.json({ rata_rata: Number(hasil.rows[0].rata_rata) });
  } catch (err) {
    next(err);
  }
});

export default router;