import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /api/categories  -> hanya kategori yang aktif
router.get("/", async (req, res, next) => {
  try {
    const hasil = await pool.query(
      `SELECT id, nama_kategori, status_kategori
       FROM categories
       WHERE status_kategori = 'aktif'
       ORDER BY id`
    );
    res.json(hasil.rows);
  } catch (err) {
    next(err);
  }
});

export default router;
