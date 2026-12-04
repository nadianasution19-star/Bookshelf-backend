// REVIEW SERVICE -> backend (GET dan POST /api/books/:id/reviews)
import { apiFetch } from "./api";

// GET /api/books/:id/reviews
// -> [{ id, book_id, user_id, nama_user, rating, komentar, created_at }]
export async function getReviews(bookId) {
  const { ok, data } = await apiFetch(`/books/${bookId}/reviews`);
  if (!ok) throw new Error(data?.pesan ?? "Gagal memuat ulasan");
  return data;
}

// POST /api/books/:id/reviews   body: { rating, komentar }
// Pengirim ulasan diambil server dari token, jadi parameter `user` tidak dipakai lagi.
// Parameternya dibiarkan supaya pemanggilan di ReviewSection tidak perlu diubah.
// eslint-disable-next-line no-unused-vars
export async function addReview({ bookId, user, rating, komentar }) {
  const { ok, data } = await apiFetch(`/books/${bookId}/reviews`, {
    method: "POST",
    body: { rating: Number(rating), komentar },
  });
  if (!ok) throw new Error(data?.pesan ?? "Gagal mengirim ulasan");
  return data;
}