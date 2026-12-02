import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// POST /api/newsletter   body: { "email": "nama@email.com" }
router.post("/", async (req, res, next) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();

  if (email === "") {
    return res.status(400).json({ pesan: "Email belum diisi." });
  }
  if (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ pesan: "Format email belum benar. Contoh: nama@email.com" });
  }

  try {
    const hasil = await pool.query(
      "INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING",
      [email]
    );
    if (hasil.rowCount === 0) {
      return res.status(409).json({ pesan: "Email ini sudah terdaftar." });
    }
    res.status(201).json({ pesan: "Berhasil berlangganan." });
  } catch (err) {
    next(err);
  }
});

export default router;