import { apiFetch } from "./api";

// GET /api/wishlist  -> { jumlah, items: [{ id_wishlist, user_id, book_id, added_at }] }
// eslint-disable-next-line no-unused-vars
export async function getWishlist(userId) {
  const { ok, data } = await apiFetch("/wishlist");
  if (!ok) return [];
  return data.items;
}

// POST /api/wishlist/:bookId  (toggle: tambah kalau belum ada, hapus kalau sudah ada)
// eslint-disable-next-line no-unused-vars
export async function toggleWishlist(userId, bookId) {
  const { ok, data } = await apiFetch(`/wishlist/${bookId}`, { method: "POST" });
  if (!ok) throw new Error(data?.pesan ?? "Gagal mengubah wishlist.");
  return data.items;
}