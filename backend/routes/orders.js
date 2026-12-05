import { Router } from "express";
import { pool } from "../db.js";
import { verifyToken } from "../middleware/auth.js";

const router = Router();

const STATUS_VALID = ["Diproses", "Dikirim", "Selesai", "Dibatalkan"];

function statusStok(stok) {
  if (stok <= 0) return "habis";
  if (stok <= 5) return "stok_terbatas";
  return "tersedia";
}

// requireAdmin lokal: cek role langsung ke database.
async function requireAdmin(req, res, next) {
  try {
    const { rows } = await pool.query(
      "SELECT user_privilege FROM users WHERE id_user = $1",
      [req.user.id_user]
    );
    if (!rows.length || rows[0].user_privilege !== "admin") {
      return res.status(403).json({ pesan: "Hanya admin yang boleh mengakses ini." });
    }
    next();
  } catch (err) {
    next(err);
  }
}

router.use(verifyToken);

// ================= POST /api/orders/checkout =================
// Body: { items: [{ book_id, qty }], nama_pembeli, telepon, alamat, metode }
router.post("/checkout", async (req, res, next) => {
  const { items, nama_pembeli, telepon, alamat, metode } = req.body;

  if (!Array.isArray(items) || items.length === 0)
    return res.status(400).json({ pesan: "Keranjang kosong." });
  if (!nama_pembeli || !metode)
    return res.status(400).json({ pesan: "Nama pembeli dan metode pembayaran wajib diisi." });

  const merged = new Map();
  for (const it of items) {
    const id = Number(it.book_id);
    const qty = Number(it.qty);
    if (!Number.isInteger(id) || !Number.isInteger(qty) || qty < 1)
      return res.status(400).json({ pesan: "Data item tidak valid." });
    merged.set(id, (merged.get(id) || 0) + qty);
  }
  const sorted = [...merged.entries()].sort((a, b) => a[0] - b[0]);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    let totalHarga = 0;
    let totalItem = 0;
    const lines = [];

    for (const [bookId, qty] of sorted) {
      const { rows } = await client.query(
        "SELECT id, judul, harga, stok FROM books WHERE id = $1 FOR UPDATE",
        [bookId]
      );
      if (!rows.length) throw { status: 404, pesan: `Buku ${bookId} tidak ditemukan.` };
      if (rows[0].stok < qty)
        throw { status: 409, pesan: `Stok "${rows[0].judul}" tidak cukup (sisa ${rows[0].stok}).` };

      totalHarga += rows[0].harga * qty; // harga dari DB, bukan dari frontend
      totalItem += qty;
      lines.push({ bookId, qty, harga: rows[0].harga });
    }

    const { rows: [order] } = await client.query(
      `INSERT INTO orders (user_id, nama_pembeli, telepon, alamat, metode, total_item, total_harga)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id_order`,
      [req.user.id_user, nama_pembeli, telepon || null, alamat || null, metode, totalItem, totalHarga]
    );

    for (const l of lines) {
      await client.query(
        "INSERT INTO order_items (order_id, book_id, harga, jumlah) VALUES ($1, $2, $3, $4)",
        [order.id_order, l.bookId, l.harga, l.qty]
      );
      await client.query("UPDATE books SET stok = stok - $1 WHERE id = $2", [l.qty, l.bookId]);
    }

    await client.query("COMMIT");
    res.status(201).json({
      id_order: order.id_order,
      total_item: totalItem,
      total_harga: totalHarga,
      status: "Diproses",
    });
  } catch (err) {
    await client.query("ROLLBACK");
    if (err.status) return res.status(err.status).json({ pesan: err.pesan });
    next(err);
  } finally {
    client.release();
  }
});

// ================= GET /api/orders  (riwayat user) =================
router.get("/", async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT o.id_order, o.nama_pembeli, o.telepon, o.alamat, o.metode,
              o.total_item, o.total_harga, o.status,
              to_char(o.tanggal, 'YYYY-MM-DD HH24:MI:SS') AS tanggal,
              json_agg(json_build_object(
                'book_id', oi.book_id,
                'judul', b.judul,
                'penulis', b.penulis,
                'cover_img', b.cover_img,
                'harga', oi.harga,
                'jumlah', oi.jumlah
              ) ORDER BY oi.id_item) AS items
       FROM orders o
       JOIN order_items oi ON oi.order_id = o.id_order
       JOIN books b ON b.id = oi.book_id
       WHERE o.user_id = $1
       GROUP BY o.id_order
       ORDER BY o.tanggal DESC`,
      [req.user.id_user]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// ================= GET /api/orders/admin  (semua pesanan) =================
router.get("/admin", requireAdmin, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT o.id_order, o.user_id, u.email, o.nama_pembeli, o.metode,
              o.total_item, o.total_harga, o.status,
              to_char(o.tanggal, 'YYYY-MM-DD HH24:MI:SS') AS tanggal
       FROM orders o
       LEFT JOIN users u ON u.id_user = o.user_id
       ORDER BY o.tanggal DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// ================= PATCH /api/orders/admin/:id/status =================
router.patch("/admin/:id/status", requireAdmin, async (req, res, next) => {
  const { status } = req.body;

  if (!/^\d+$/.test(req.params.id))
    return res.status(400).json({ pesan: "ID pesanan harus berupa angka." });
  const id = Number(req.params.id);

  if (!STATUS_VALID.includes(status))
    return res.status(400).json({ pesan: `Status harus salah satu dari: ${STATUS_VALID.join(", ")}.` });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const { rows } = await client.query(
      "SELECT status FROM orders WHERE id_order = $1 FOR UPDATE",
      [id]
    );
    if (!rows.length) throw { status: 404, pesan: "Pesanan tidak ditemukan." };

    // dibatalkan -> kembalikan stok (hanya sekali)
    if (status === "Dibatalkan" && rows[0].status !== "Dibatalkan") {
      await client.query(
        `UPDATE books b SET stok = b.stok + oi.jumlah
         FROM order_items oi
         WHERE oi.book_id = b.id AND oi.order_id = $1`,
        [id]
      );
    }

    await client.query("UPDATE orders SET status = $1 WHERE id_order = $2", [status, id]);
    await client.query("COMMIT");
    res.json({ id_order: id, status });
  } catch (err) {
    await client.query("ROLLBACK");
    if (err.status) return res.status(err.status).json({ pesan: err.pesan });
    next(err);
  } finally {
    client.release();
  }
});

// ================= GET /api/orders/operasional =================
router.get("/operasional", requireAdmin, async (req, res, next) => {
  try {
    const tertunda = await pool.query(
      `SELECT id_order, user_id, nama_pembeli, telepon, total_harga,
              to_char(tanggal, 'YYYY-MM-DD HH24:MI:SS') AS tanggal,
              (CURRENT_DATE - tanggal::date) AS hari_tertunda
       FROM orders
       WHERE status = 'Diproses' AND tanggal < NOW() - INTERVAL '2 days'
       ORDER BY tanggal ASC`
    );

    const buku = await pool.query(
      "SELECT id, judul, stok FROM books ORDER BY stok ASC, judul ASC"
    );

    const stokBermasalah = buku.rows
      .map((b) => ({ ...b, status_stok: statusStok(b.stok) }))
      .filter((b) => b.status_stok !== "tersedia");

    res.json({ pesanan_tertunda: tertunda.rows, stok_bermasalah: stokBermasalah });
  } catch (err) {
    next(err);
  }
});

export default router;