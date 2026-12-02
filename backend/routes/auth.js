import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { verifyToken } from "../middleware/auth.js";

const router = Router();
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/register
// body: { nama_lengkap, email, password, konfirmasi_password }
router.post("/register", async (req, res, next) => {
  const nama = String(req.body?.nama_lengkap ?? "").trim();
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");
  const konfirmasi = String(req.body?.konfirmasi_password ?? "");

  if (nama === "") return res.status(400).json({ pesan: "Nama lengkap belum diisi." });
  if (nama.length > 100) return res.status(400).json({ pesan: "Nama lengkap maksimal 100 karakter." });
  if (email === "") return res.status(400).json({ pesan: "Email belum diisi." });
  if (email.length > 150 || !REGEX_EMAIL.test(email)) {
    return res.status(400).json({ pesan: "Format email belum benar. Contoh: nama@email.com" });
  }
  if (password.length < 6) return res.status(400).json({ pesan: "Password minimal 6 karakter." });
  if (password.length > 72) return res.status(400).json({ pesan: "Password maksimal 72 karakter." });
  if (password !== konfirmasi) return res.status(400).json({ pesan: "Konfirmasi password tidak sama." });

  try {
    const sudahAda = await pool.query("SELECT 1 FROM users WHERE email = $1", [email]);
    if (sudahAda.rowCount > 0) {
      return res.status(409).json({ pesan: "Email sudah terdaftar. Silakan login." });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // user_privilege TIDAK diambil dari body: pendaftar baru selalu customer
    const hasil = await pool.query(
      `INSERT INTO users (nama_lengkap, email, password_hash, user_privilege)
       VALUES ($1, $2, $3, 'customer')
       RETURNING id_user, nama_lengkap, email, user_privilege`,
      [nama, email, passwordHash]
    );
    res.status(201).json({ pesan: "Pendaftaran berhasil. Silakan login.", user: hasil.rows[0] });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ pesan: "Email sudah terdaftar. Silakan login." });
    }
    next(err);
  }
});

// POST /api/auth/login
// body: { email, password }
router.post("/login", async (req, res, next) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");

  if (email === "" || password === "") {
    return res.status(400).json({ pesan: "Email dan password wajib diisi." });
  }

  try {
    const hasil = await pool.query(
      `SELECT id_user, nama_lengkap, email, password_hash, user_privilege, status_akun
       FROM users WHERE email = $1`,
      [email]
    );
    const u = hasil.rows[0];

    // Pesan sengaja sama untuk "email tidak ada" dan "password salah"
    const cocok = u ? await bcrypt.compare(password, u.password_hash) : false;
    if (!cocok) {
      return res.status(401).json({ pesan: "Email atau password salah." });
    }
    if (u.status_akun !== "aktif") {
      return res.status(403).json({ pesan: "Akun ini sedang nonaktif." });
    }

    await pool.query("UPDATE users SET last_login = now() WHERE id_user = $1", [u.id_user]);

    const token = jwt.sign(
      { id_user: u.id_user, user_privilege: u.user_privilege },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.json({
      token,
      user: {
        id_user: u.id_user,
        nama_lengkap: u.nama_lengkap,
        email: u.email,
        user_privilege: u.user_privilege,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me   (butuh header Authorization: Bearer <token>)
router.get("/me", verifyToken, async (req, res, next) => {
  try {
    const hasil = await pool.query(
      `SELECT id_user, nama_lengkap, email, user_privilege, status_akun
       FROM users WHERE id_user = $1`,
      [req.user.id_user]
    );
    const u = hasil.rows[0];
    if (!u || u.status_akun !== "aktif") {
      return res.status(401).json({ pesan: "Akun tidak ditemukan atau nonaktif." });
    }
    res.json({
      id_user: u.id_user,
      nama_lengkap: u.nama_lengkap,
      email: u.email,
      user_privilege: u.user_privilege,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
