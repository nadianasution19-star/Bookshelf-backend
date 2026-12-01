import { read, write } from "./storage";
import { waktuSekarang } from "../utils/format";

const KEY = "book_reviews";

// GET /api/books/:id/reviews
export async function getReviews(bookId) {
  return read(KEY, []).filter((r) => r.book_id === bookId);
}

// POST /api/books/:id/reviews   body: { rating, komentar }  (user dari token)
export async function addReview({ bookId, user, rating, komentar }) {
  const data = read(KEY, []);
  const baru = {
    id: Date.now(),
    book_id: bookId,
    user_id: user.id_user,
    nama_user: user.nama_lengkap,
    rating: Number(rating),
    komentar,
    created_at: waktuSekarang(),
  };
  data.push(baru);
  write(KEY, data);
  return baru;
}
