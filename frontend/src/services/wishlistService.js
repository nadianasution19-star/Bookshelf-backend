import { read, write } from "./storage";
import { waktuSekarang } from "../utils/format";

const KEY = "wishlists";

// GET /api/wishlist           (user dari token)
export async function getWishlist(userId) {
  return read(KEY, []).filter((w) => w.user_id === userId);
}

// POST /api/wishlist/:bookId  (toggle: tambah kalau belum ada, hapus kalau sudah ada)
// Kalau di backend dipisah: POST /api/wishlist {book_id} dan DELETE /api/wishlist/:bookId
export async function toggleWishlist(userId, bookId) {
  const data = read(KEY, []);
  const idx = data.findIndex((w) => w.user_id === userId && w.book_id === bookId);

  if (idx === -1) {
    data.push({
      id_wishlist: data.reduce((m, w) => Math.max(m, w.id_wishlist), 0) + 1,
      user_id: userId,
      book_id: bookId,
      added_at: waktuSekarang(),
    });
  } else {
    data.splice(idx, 1);
  }
  write(KEY, data);
  return data.filter((w) => w.user_id === userId);
}
