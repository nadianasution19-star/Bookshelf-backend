import { useEffect } from "react";
import { useBooks } from "../context/BooksContext";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import { recordView } from "../services/bookService";
import { rupiah } from "../utils/format";
import BookCover from "./BookCover";
import ReviewSection from "./ReviewSection";

export default function BookModal({ bookId, onClose }) {
  const { getBookById, namaKategori } = useBooks();
  const { user } = useAuth();
  const { has, toggle } = useWishlist();
  const buku = getBookById(bookId);

  // catat tampilan buku sekali per pembukaan modal
  useEffect(() => {
    recordView(bookId, user?.id_user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookId]);

  // Esc menutup modal + kunci scroll halaman di belakang
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (!buku) return null;
  const sudahWishlist = has(buku.id);

  return (
    <div onClick={onClose} className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto border-2 border-slate-900 bg-amber-50 p-6 shadow-2xl"
      >
        <button onClick={onClose} aria-label="Tutup" className="absolute top-3 right-4 text-2xl font-bold">&times;</button>

        <div className="grid gap-6 md:grid-cols-[220px_1fr]">
          <BookCover book={buku} />
          <div>
            <p className="mb-1 text-sm text-amber-700">{namaKategori(buku.kategori_id)}</p>
            <h2 className="text-2xl font-bold">{buku.judul}</h2>
            <p className="mb-4 text-gray-500">oleh {buku.penulis}</p>
            <p className="mb-4 text-xl font-bold">{rupiah(buku.harga)}</p>
            <p className="mb-4">{buku.deskripsi}</p>
            <p className="text-sm text-slate-600">Tahun terbit: {buku.tahun_terbit}</p>
            <p className="mb-6 text-sm text-slate-600">{buku.stok <= 0 ? "Stok habis" : `Stok: ${buku.stok}`}</p>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => toggle(buku.id)}
                className={
                  sudahWishlist
                    ? "border-2 border-amber-600 bg-amber-600 px-5 py-3 font-bold text-white transition hover:bg-amber-700"
                    : "border-2 border-slate-900 bg-slate-900 px-5 py-3 font-bold text-[#F6F1E4] transition hover:bg-black"
                }
              >
                {sudahWishlist ? "Hapus dari Wishlist" : "Tambah ke Wishlist"}
              </button>
              <button onClick={onClose} className="border-2 border-slate-900 px-5 py-3 font-bold hover:bg-slate-900 hover:text-[#F6F1E4]">
                Tutup
              </button>
            </div>
          </div>
        </div>

        <ReviewSection bookId={buku.id} />
      </div>
    </div>
  );
}
