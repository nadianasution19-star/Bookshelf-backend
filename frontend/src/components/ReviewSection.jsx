import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getReviews, addReview } from "../services/reviewService";
import { formatWaktu } from "../utils/format";

export default function ReviewSection({ bookId }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState("5");
  const [komentar, setKomentar] = useState("");


  useEffect(() => {
  getReviews(bookId).then(setReviews).catch(() => setReviews([]));
  }, [bookId]);

  async function kirim(e) {
    e.preventDefault();
    if (!komentar.trim()) {
      alert("Komentar tidak boleh kosong.");
      return;
    }
    try { 
      await addReview({ bookId, user, rating, komentar: komentar.trim() });
     }
     catch (err) { alert(err.message); }
    setKomentar("");
    setRating("5");
    setReviews(await getReviews(bookId));
  }

  return (
    <div className="mt-6">
      <hr className="my-6 border-slate-900" />
      <h3 className="mb-2 text-xl font-bold">Ulasan Pembaca ({reviews.length})</h3>

      <div className="mb-4 max-h-48 overflow-y-auto">
        {reviews.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">Belum ada ulasan untuk buku ini.</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="border-b border-amber-200 py-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold">{r.nama_user}</span>
                <span className="font-bold text-amber-600">{"⭐".repeat(r.rating)}</span>
              </div>
              <p className="mt-1 text-sm">{r.komentar}</p>
              <span className="text-xs text-slate-400">{formatWaktu(r.created_at)}</span>
            </div>
          ))
        )}
      </div>

      {user ? (
        <form onSubmit={kirim} className="mt-4 border-2 border-slate-900 bg-white p-4">
          <h4 className="mb-2 font-bold">Tulis Ulasan</h4>
          <div className="mb-3">
            <label className="mb-1 block text-sm">Rating</label>
            <select value={rating} onChange={(e) => setRating(e.target.value)} className="border-2 border-slate-900 bg-white px-3 py-1">
              <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
              <option value="4">⭐⭐⭐⭐ (4/5)</option>
              <option value="3">⭐⭐⭐ (3/5)</option>
              <option value="2">⭐⭐ (2/5)</option>
              <option value="1">⭐ (1/5)</option>
            </select>
          </div>
          <textarea
            value={komentar}
            onChange={(e) => setKomentar(e.target.value)}
            rows={3}
            placeholder="Bagaimana pendapatmu tentang buku ini?"
            className="mb-3 w-full border-2 border-slate-900 p-2"
          />
          <button type="submit" className="bg-slate-900 px-4 py-2 font-bold text-white hover:bg-black">Kirim Ulasan</button>
        </form>
      ) : (
        <p className="mt-4 border-2 border-dashed border-slate-400 p-3 text-sm text-slate-600">
          <Link to="/login" className="font-bold underline">Login</Link> untuk menulis ulasan.
        </p>
      )}
    </div>
  );
}
