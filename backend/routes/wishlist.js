import { Router } from "express";
import { pool } from "../db.js";
import { verifyToken } from "../middleware/auth.js";

const router = Router();

router.use(verifyToken);

// added_at dikirim sebagai teks "YYYY-MM-DD HH:MM:SS" (waktu WIB), karena
// formatWaktu() di frontend membaca format itu, bukan format ISO.
async function ambilWishlist(idUser) {
  const hasil = await pool.query(
    `SELECT id_wishlist, user_id, book_id,
            to_char(added_at, 'YYYY-MM-DD HH24:MI:SS') AS added_at
     FROM wishlists
     WHERE user_id = $1
     ORDER BY added_at DESC, id_wishlist DESC`,
    [idUser]
  );
  return hasil.rows;
}

// GET /api/wishlist
router.get("/", async (req, res, next) => {
  try {
    const items = await ambilWishlist(req.user.id_user);
    res.json({ jumlah: items.length, items });
  } catch (err) {
    next(err);
  }
});

// POST /api/wishlist/:bookId   (toggle)
router.post("/:bookId", async (req, res, next) => {
  if (!/^\d+$/.test(req.params.bookId)) {
    return res.status(400).json({ pesan: "ID buku harus berupa angka." });
  }
  const idUser = req.user.id_user;
  const idBuku = Number(req.params.bookId);

  try {
    let status;
    const hapus = await pool.query(
      "DELETE FROM wishlists WHERE user_id = $1 AND book_id = $2",
      [idUser, idBuku]
    );

    if (hapus.rowCount > 0) {
      status = "dihapus";
    } else {
      // INSERT ... SELECT: kalau bukunya tidak ada, tidak ada baris yang masuk.
      // ON CONFLICT: aman kalau dua klik datang bersamaan (UNIQUE user_id, book_id).
      const tambah = await pool.query(
        `INSERT INTO wishlists (user_id, book_id)
         SELECT $1, b.id FROM books b WHERE b.id = $2
         ON CONFLICT (user_id, book_id) DO NOTHING`,
        [idUser, idBuku]
      );
      if (tambah.rowCount === 0) {
        const ada = await pool.query("SELECT 1 FROM books WHERE id = $1", [idBuku]);
        if (ada.rowCount === 0) {
          return res.status(404).json({ pesan: "Buku tidak ditemukan." });
        }
      }
      status = "ditambahkan";
    }

    const items = await ambilWishlist(idUser);
    res.json({ status, jumlah: items.length, items });
  } catch (err) {
    next(err);
  }
});

export default router;