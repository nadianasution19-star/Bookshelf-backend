// POST /api/newsletter { email } -> { error } (error = null kalau berhasil)
// menyimpan ke backend
import { apiFetch } from "./api";

export async function subscribe(email) {
  const { ok, data } = await apiFetch("/newsletter", {
    method: "POST",
    body: { email },
  });
  return { error: ok ? null : data?.pesan ?? "Terjadi kesalahan, coba lagi." };
}