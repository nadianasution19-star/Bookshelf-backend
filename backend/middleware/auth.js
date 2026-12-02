import "dotenv/config";
import jwt from "jsonwebtoken";

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET belum diisi di .env (lihat .env.example).");
}

// Memeriksa token di header:  Authorization: Bearer <token>
// Kalau valid, data pengguna disimpan di req.user
export function verifyToken(req, res, next) {
  const header = req.headers.authorization ?? "";
  const [jenis, token] = header.split(" ");

  if (jenis !== "Bearer" || !token) {
    return res.status(401).json({ pesan: "Silakan login terlebih dahulu." });
  }

  try {
    const isi = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id_user: isi.id_user, user_privilege: isi.user_privilege };
    next();
  } catch (err) {
    return res.status(401).json({ pesan: "Token tidak valid atau sudah kedaluwarsa. Silakan login lagi." });
  }
}

// Dipasang SETELAH verifyToken. Hanya admin yang boleh lewat.
export function requireAdmin(req, res, next) {
  if (req.user?.user_privilege !== "admin") {
    return res.status(403).json({ pesan: "Akses ditolak. Khusus admin." });
  }
  next();
}
