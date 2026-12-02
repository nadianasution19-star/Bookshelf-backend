// ============================================================
// AUTH SERVICE (tersambung ke backend)
// Token JWT disimpan di localStorage lewat services/api.js.
// Data user yang tampil di layar disimpan di KEY_USER; kebenaran akhirnya
// tetap diputuskan server (GET /api/auth/me dan pemeriksaan role di tiap endpoint).
// ============================================================
import { read, write, remove } from "./storage";
import { apiFetch, getToken, simpanToken, hapusToken } from "./api";

const KEY_USER = "user_login";

export { getToken };

function hapusSesi() {
  hapusToken();
  remove(KEY_USER);
}

// POST /api/auth/register  -> return string error, "" kalau sukses
export async function register(nama, email, password, konfirmasi) {
  const { ok, data } = await apiFetch("/auth/register", {
    method: "POST",
    body: {
      nama_lengkap: nama,
      email,
      password,
      konfirmasi_password: konfirmasi,
    },
  });
  return ok ? "" : data?.pesan ?? "Pendaftaran gagal.";
}

// POST /api/auth/login  -> { error: string, user: object|null }
export async function login(email, password) {
  const { ok, data } = await apiFetch("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  if (!ok) return { error: data?.pesan ?? "Login gagal.", user: null };

  simpanToken(data.token);
  write(KEY_USER, data.user);
  return { error: "", user: data.user };
}

// Dibaca sinkron saat aplikasi dimuat. Dianggap login hanya kalau token ada.
export function getSesi() {
  if (!getToken()) return null;
  return read(KEY_USER, null);
}

// GET /api/auth/me  -> user terbaru dari server, atau null kalau token ditolak
export async function getSesiDariServer() {
  if (!getToken()) return null;

  const { ok, status, data } = await apiFetch("/auth/me");
  if (ok) {
    write(KEY_USER, data);
    return data;
  }
  if (status === 401) {
    hapusSesi(); // token kedaluwarsa / tidak valid
    return null;
  }
  return getSesi(); // server mati atau error lain: pertahankan sesi yang ada
}

// Logout dengan JWT = menghapus token di browser. Tidak perlu endpoint server.
export async function logout() {
  hapusSesi();
}
