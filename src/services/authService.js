// ============================================================
// AUTH SERVICE
// PERINGATAN: hash di bawah hanya simulasi. Backend wajib memakai bcrypt/argon2,
// dan sesi sebaiknya memakai JWT / cookie httpOnly. Cek role admin juga HARUS di server.
// ============================================================
import { read, write, remove } from "./storage";
import { waktuSekarang } from "../utils/format";

const KEY_USERS = "users";
const KEY_SESI = "user_login";

function hashPassword(teks) {
  let hasil = 7;
  for (let i = 0; i < teks.length; i++) {
    hasil = (hasil * 31 + teks.charCodeAt(i)) % 1000000007;
  }
  return "h" + hasil;
}

function ambilUsers() {
  const users = read(KEY_USERS, null);
  if (users) return users;
  const awal = [
    {
      id_user: 1, nama_lengkap: "hirono", email: "hirono@gmail.com",
      password_hash: hashPassword("hirono123"), no_hp: "081234567890",
      alamat: "Jl. Bunga No. 12", user_privilege: "customer", status_akun: "aktif",
      created_at: "2026-10-01 08:00:00", last_login: null,
    },
    {
      id_user: 2, nama_lengkap: "Admin Bookshelf", email: "admin@gmail.com",
      password_hash: hashPassword("admin123"), no_hp: "081234567891",
      alamat: "Kantor Pusat Bookshelf", user_privilege: "admin", status_akun: "aktif",
      created_at: "2026-10-01 08:00:00", last_login: null,
    },
  ];
  write(KEY_USERS, awal);
  return awal;
}

// POST /api/auth/register  -> return string error, "" kalau sukses
export async function register(nama, email, password, konfirmasi) {
  const users = ambilUsers();
  email = email.trim().toLowerCase();

  if (nama.trim() === "") return "Nama lengkap belum diisi.";
  if (email === "") return "Email belum diisi.";
  if (!email.includes("@") || !email.includes(".")) return "Format email belum benar. Contoh: nama@email.com";
  if (password.length < 6) return "Password minimal 6 karakter.";
  if (password !== konfirmasi) return "Konfirmasi password tidak sama.";
  if (users.some((u) => u.email === email)) return "Email sudah terdaftar. Silakan login.";

  users.push({
    id_user: users.reduce((m, u) => Math.max(m, u.id_user), 0) + 1,
    nama_lengkap: nama.trim(),
    email,
    password_hash: hashPassword(password),
    no_hp: "",
    alamat: "",
    user_privilege: "customer", // pendaftar baru selalu customer
    status_akun: "aktif",
    created_at: waktuSekarang(),
    last_login: null,
  });
  write(KEY_USERS, users);
  return "";
}

// POST /api/auth/login  -> { error: string, user: object|null }
export async function login(email, password) {
  const users = ambilUsers();
  email = email.trim().toLowerCase();

  if (email === "" || password === "") return { error: "Email dan password wajib diisi.", user: null };

  const u = users.find((x) => x.email === email && x.password_hash === hashPassword(password));
  if (!u) return { error: "Email atau password salah.", user: null };
  if (u.status_akun !== "aktif") return { error: "Akun ini sedang nonaktif.", user: null };

  u.last_login = waktuSekarang();
  write(KEY_USERS, users);

  const sesi = {
    id_user: u.id_user,
    nama_lengkap: u.nama_lengkap,
    email: u.email,
    user_privilege: u.user_privilege,
  };
  write(KEY_SESI, sesi);
  return { error: "", user: sesi };
}

// GET /api/auth/me
export function getSesi() {
  return read(KEY_SESI, null);
}

// POST /api/auth/logout
export async function logout() {
  remove(KEY_SESI);
}
