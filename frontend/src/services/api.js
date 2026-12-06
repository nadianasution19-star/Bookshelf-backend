// Pembantu fetch untuk SEMUA service. Cukup panggil apiFetch("/books") dan seterusnya.
// - Alamat otomatis diawali /api (di-proxy Vite ke http://localhost:3000)
// - Token login otomatis dikirim lewat header Authorization
// - Hasil selalu berbentuk { ok, status, data }, tidak melempar error kalau server mati
import { read, write, remove } from "./storage";

const KEY_TOKEN = "token";

const BASE_URL_API = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

export const getToken = () => read(KEY_TOKEN, null);
export const simpanToken = (token) => write(KEY_TOKEN, token);
export const hapusToken = () => remove(KEY_TOKEN);

export async function apiFetch(path, { method = "GET", body } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(`${BASE_URL_API}/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    return {
      ok: false,
      status: 0,
      data: { pesan: "Tidak dapat terhubung ke server. Pastikan backend sudah berjalan." },
    };
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // respons tanpa isi JSON
  }
  return { ok: res.ok, status: res.status, data };
}
