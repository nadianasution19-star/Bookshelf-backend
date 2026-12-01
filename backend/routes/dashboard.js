import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /api/dashboard/omzet-bulan-ini
router.get("/omzet-bulan-ini", async (req, res, next) => {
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
router.get("/rata-rata-pesanan", async (req, res, next) => {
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