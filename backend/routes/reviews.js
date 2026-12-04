import { Router } from "express";
import { pool } from "../db.js";
import { verifyToken } from "../middleware/auth.js";

const router = Router();

// created_at dikirim sebagai teks "YYYY-MM-DD HH:MM:SS" (WIB), karena formatWaktu()
// di frontend membaca format itu. id_review diberi nama id supaya cocok dengan key di ReviewSection.
const AMBIL_ULASAN = `
  SELECT r.id_review AS id, r.book_id, r.user_id, u.nama_lengkap AS nama_user,
         r.rating, r.komentar,
         to_char(r.created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at
  FROM reviews r
  JOIN users u ON u.id_user = r.user_id`;

// GET /api/books/:id/reviews   (boleh diakses tamu)
router.get("/:id/reviews", async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ pesan: "ID buku harus berupa angka." });
  }
  const idBuku = Number(req.params.id);

  try {
    const ada = await pool.query("SELECT 1 FROM books WHERE id = $1", [idBuku]);
    if (ada.rowCount === 0) {
      return res.status(404).json({ pesan: "Buku tidak ditemukan." });
    }

    const hasil = await pool.query(
      `${AMBIL_ULASAN}
       WHERE r.book_id = $1
       ORDER BY r.created_at DESC, r.id_review DESC`,
      [idBuku]
    );
    res.json(hasil.rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/books/:id/reviews   body: { rating, komentar }   (harus login)
// user_id diambil dari token, bukan dari body, supaya tidak bisa menulis atas nama orang lain.
router.post("/:id/reviews", verifyToken, async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ pesan: "ID buku harus berupa angka." });
  }
  const idBuku = Number(req.params.id);

  const rating = Number(req.body?.rating);
  const komentar = String(req.body?.komentar ?? "").trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ pesan: "Rating harus berupa angka 1 sampai 5." });
  }
  if (komentar === "") {
    return res.status(400).json({ pesan: "Komentar tidak boleh kosong." });
  }
  if (komentar.length > 1000) {
    return res.status(400).json({ pesan: "Komentar maksimal 1000 karakter." });
  }

  try {
    // INSERT ... SELECT: kalau bukunya tidak ada, tidak ada baris yang masuk (rowCount 0)
    const masuk = await pool.query(
      `INSERT INTO reviews (book_id, user_id, rating, komentar)
       SELECT b.id, $2::int, $3::int, $4::text FROM books b WHERE b.id = $1
       RETURNING id_review`,
      [idBuku, req.user.id_user, rating, komentar]
    );
    if (masuk.rowCount === 0) {
      return res.status(404).json({ pesan: "Buku tidak ditemukan." });
    }

    const baru = await pool.query(`${AMBIL_ULASAN} WHERE r.id_review = $1`, [
      masuk.rows[0].id_review,
    ]);
    res.status(201).json(baru.rows[0]);
  } catch (err) {
    next(err);
  }
});

export default router;