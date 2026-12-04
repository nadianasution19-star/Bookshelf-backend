import { Router } from "express";
import { pool } from "../db.js";
import { statusStok } from "../utils/stok.js";
import { verifyToken, requireAdmin } from "../middleware/auth.js";

const router = Router();
const MAKS_POPULER = 8;

// Semua endpoint di file ini khusus admin
const khususAdmin = [verifyToken, requireAdmin];

function angka(nilai) {
  if (nilai === undefined || nilai === null || String(nilai).trim() === "") return NaN;
  return Number(nilai);
}

// Membaca dan memeriksa body dari form Admin.
function bacaBuku(body) {
  const judul = String(body?.judul ?? "").trim();
  const penulis = String(body?.penulis ?? "").trim();
  const coverImg = String(body?.cover_img ?? "").trim();
  const deskripsi = String(body?.deskripsi ?? "").trim();
  const harga = angka(body?.harga);
  const stok = angka(body?.stok);
  const kategoriId = angka(body?.kategori_id);
  const populer = body?.populer ?? "tidak";

  let pesan = null;
  if (judul === "") pesan = "Judul wajib diisi.";
  else if (judul.length > 200) pesan = "Judul maksimal 200 karakter.";
  else if (penulis === "") pesan = "Penulis wajib diisi.";
  else if (penulis.length > 150) pesan = "Penulis maksimal 150 karakter.";
  else if (coverImg.length > 200) pesan = "URL cover maksimal 200 karakter.";
  else if (!Number.isInteger(harga) || harga < 0) pesan = "Harga harus bilangan bulat 0 atau lebih.";
  else if (!Number.isInteger(stok) || stok < 0) pesan = "Stok harus bilangan bulat 0 atau lebih.";
  else if (!Number.isInteger(kategoriId) || kategoriId < 1) pesan = "Kategori tidak valid.";
  else if (populer !== "ya" && populer !== "tidak") pesan = "Populer harus 'ya' atau 'tidak'.";

  if (pesan) return { pesan };
  return { data: { judul, penulis, coverImg, deskripsi, harga, stok, kategoriId, populer } };
}

// Satu buku lengkap dengan nama kategori dan status_stok (bentuknya sama dengan GET /api/books/:id)
async function ambilBuku(id) {
  const hasil = await pool.query(
    `SELECT b.id, b.judul, b.penulis, b.cover_img, b.deskripsi, b.harga,
            b.kategori_id, c.nama_kategori, b.populer, b.stok,
            b.tahun_terbit, b.tanggal_rilis, b.created_at
     FROM books b
     LEFT JOIN categories c ON c.id = b.kategori_id
     WHERE b.id = $1`,
    [id]
  );
  const b = hasil.rows[0];
  return b ? { ...b, status_stok: statusStok(b.stok) } : null;
}

// maksimal 8 buku populer.
// Buku yang baru disimpan diutamakan; kelebihannya dicabut mulai dari id terbesar
// populer yang paling akhir dicabut.
async function batasiPopuler(client, idDiutamakan) {
  await client.query(
    `UPDATE books SET populer = 'tidak'
     WHERE populer = 'ya'
       AND id NOT IN (
         SELECT id FROM books
         WHERE populer = 'ya'
         ORDER BY (id = $1) DESC, id ASC
         LIMIT $2
       )`,
    [idDiutamakan, MAKS_POPULER]
  );
}

// ENDPOINT -------------------------------------

// POST /api/books (admin)
router.post("/", khususAdmin, async (req, res, next) => {
  const { data, pesan } = bacaBuku(req.body);
  if (pesan) return res.status(400).json({ pesan });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const baru = await client.query(
      `INSERT INTO books (judul, penulis, cover_img, deskripsi, harga, kategori_id,
                          populer, stok, tahun_terbit, tanggal_rilis)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8,
               EXTRACT(YEAR FROM now())::int, CURRENT_DATE)
       RETURNING id`,
      [data.judul, data.penulis, data.coverImg, data.deskripsi, data.harga,
       data.kategoriId, data.populer, data.stok]
    );
    const id = baru.rows[0].id;
    if (data.populer === "ya") await batasiPopuler(client, id);
    await client.query("COMMIT");

    res.status(201).json(await ambilBuku(id));
  } catch (err) {
    await client.query("ROLLBACK");
    if (err.code === "23503") {
      return res.status(400).json({ pesan: "Kategori tidak ditemukan." });
    }
    next(err);
  } finally {
    client.release();
  }
});

// PUT /api/books/:id (admin)
// tahun_terbit, tanggal_rilis, dan created_at g diubah.
router.put("/:id", khususAdmin, async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ pesan: "ID buku harus berupa angka." });
  }
  const id = Number(req.params.id);

  const { data, pesan } = bacaBuku(req.body);
  if (pesan) return res.status(400).json({ pesan });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const lama = await client.query("SELECT populer FROM books WHERE id = $1 FOR UPDATE", [id]);
    if (lama.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ pesan: "Buku tidak ditemukan." });
    }

    await client.query(
      `UPDATE books
       SET judul = $1, penulis = $2, cover_img = $3, deskripsi = $4,
           harga = $5, kategori_id = $6, populer = $7, stok = $8
       WHERE id = $9`,
      [data.judul, data.penulis, data.coverImg, data.deskripsi, data.harga,
       data.kategoriId, data.populer, data.stok, id]
    );

    // Batas 8 hanya perlu diperiksa kalau buku ini BARU aja dijadikan populer
    if (data.populer === "ya" && lama.rows[0].populer !== "ya") {
      await batasiPopuler(client, id);
    }
    await client.query("COMMIT");

    res.json(await ambilBuku(id));
  } catch (err) {
    await client.query("ROLLBACK");
    if (err.code === "23503") {
      return res.status(400).json({ pesan: "Kategori tidak ditemukan." });
    }
    next(err);
  } finally {
    client.release();
  }
});

// DELETE /api/books/:id (admin)
// wishlists, reviews, dan book_views ikut terhapus otomatis (ON DELETE CASCADE).
// Buku yang sudah pernah dipesan TIDAK bisa dihapus (order_items memegang foreign key-nya).
router.delete("/:id", khususAdmin, async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ pesan: "ID buku harus berupa angka." });
  }

  try {
    const hasil = await pool.query("DELETE FROM books WHERE id = $1", [Number(req.params.id)]);
    if (hasil.rowCount === 0) {
      return res.status(404).json({ pesan: "Buku tidak ditemukan." });
    }
    res.json({ pesan: "Buku berhasil dihapus." });
  } catch (err) {
    if (err.code === "23503") {
      return res.status(409).json({ pesan: "Buku tidak bisa dihapus karena sudah pernah dipesan." });
    }
    next(err);
  }
});

export default router;