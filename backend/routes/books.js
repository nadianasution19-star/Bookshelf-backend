import { Router } from "express";
import { pool } from "../db.js";
import { statusStok } from "../utils/stok.js";
import { optionalToken } from "../middleware/auth.js";

const router = Router();

// Pilihan urutan. Dipetakan ke potongan SQL tetap, input pengguna TIDAK
// pernah ditempel langsung ke SQL (supaya aman dari SQL injection).
const URUTAN = {
  terbaru: "b.created_at DESC",
  termurah: "b.harga ASC",
  termahal: "b.harga DESC",
  judul: "b.judul ASC",
};

// GET /api/books?search=...&kategori=...&sort=...
//   search   : cari di judul atau penulis
//   kategori : id kategori (mis. 1) ATAU nama kategori (mis. Novel)
//   sort     : terbaru (default) | termurah | termahal | judul
router.get("/", async (req, res, next) => {
  const search = String(req.query.search ?? "").trim();
  const kategori = String(req.query.kategori ?? "").trim();
  const sort = String(req.query.sort ?? "terbaru");
  const populer = String(req.query.populer ?? "").trim();

  if (!(sort in URUTAN)) {
    return res.status(400).json({
      pesan: `Nilai sort tidak dikenal. Pilihan: ${Object.keys(URUTAN).join(", ")}`,
    });
  }

  const kondisi = [];
  const nilai = [];

  if (search !== "") {
    nilai.push(`%${search}%`);
    kondisi.push(`(b.judul ILIKE $${nilai.length} OR b.penulis ILIKE $${nilai.length})`);
  }

  if (kategori !== "") {
    if (/^\d+$/.test(kategori)) {
      nilai.push(Number(kategori));
      kondisi.push(`b.kategori_id = $${nilai.length}`);
    } else {
      nilai.push(kategori.toLowerCase());
      kondisi.push(`LOWER(c.nama_kategori) = $${nilai.length}`);
    }
  }

  if (populer === "ya") kondisi.push("b.populer = 'ya'");
  const where = kondisi.length > 0 ? `WHERE ${kondisi.join(" AND ")}` : "";
  const batas = populer === "ya" ? "LIMIT 8" : "";

  try {
    const hasil = await pool.query(
      `SELECT b.id, b.judul, b.penulis, b.cover_img, b.deskripsi, b.harga,
              b.kategori_id, c.nama_kategori, b.populer, b.stok,
              b.tahun_terbit, b.tanggal_rilis, b.created_at
       FROM books b
       LEFT JOIN categories c ON c.id = b.kategori_id
       ${where}
       ORDER BY ${URUTAN[sort]}, b.id ASC ${batas}`, 
      nilai
    );

    const buku = hasil.rows.map((b) => ({ ...b, status_stok: statusStok(b.stok) }));
    res.json(buku);
  } catch (err) {
    next(err);
  }
});

// GET /api/books/:id  -> detail satu buku (untuk modal detail)
router.get("/:id", async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ pesan: "ID buku harus berupa angka." });
  }

  try {
    const hasil = await pool.query(
      `SELECT b.id, b.judul, b.penulis, b.cover_img, b.deskripsi, b.harga,
              b.kategori_id, c.nama_kategori, b.populer, b.stok,
              b.tahun_terbit, b.tanggal_rilis, b.created_at
       FROM books b
       LEFT JOIN categories c ON c.id = b.kategori_id
       WHERE b.id = $1`,
      [Number(req.params.id)]
    );

    if (hasil.rowCount === 0) {
      return res.status(404).json({ pesan: "Buku tidak ditemukan." });
    }
    const b = hasil.rows[0];
    res.json({ ...b, status_stok: statusStok(b.stok) });
  } catch (err) {
    next(err);
  }
});

// POST /api/books/:id/views  
router.post("/:id/views", optionalToken, async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ pesan: "ID buku harus berupa angka." });
  }

  try {
    // INSERT ... SELECT: kalau bukunya tidak ada, tidak ada baris yang masuk (rowCount 0)
    const hasil = await pool.query(
      `INSERT INTO book_views (user_id, book_id)
       SELECT $1, b.id FROM books b WHERE b.id = $2`,
      [req.user?.id_user ?? null, Number(req.params.id)]
    );

    if (hasil.rowCount === 0) {
      return res.status(404).json({ pesan: "Buku tidak ditemukan." });
    }
    res.status(201).json({ pesan: "Tampilan buku dicatat." });
  } catch (err) {
    next(err);
  }
});

export default router;
