import { useBooks } from "../context/BooksContext";
import { useCart } from "../context/CartContext";
import { useBookModal } from "../context/BookModalContext";
import { rupiah, statusStok } from "../utils/format";
import BookCover from "./BookCover";

// Kartu buku di halaman katalog
export default function BookCard({ book }) {
  const { namaKategori } = useBooks();
  const { addToCart } = useCart();
  const { openBook } = useBookModal();
  const status = statusStok(book.stok);

  return (
    <article>
      <BookCover book={book} onClick={() => openBook(book.id)}>
        {status === "habis" && (
          <span className="absolute top-2 right-2 bg-[#7B202B] px-2 py-1 text-xs text-white">Habis</span>
        )}
        {status === "stok_terbatas" && (
          <span className="absolute top-2 right-2 bg-amber-600 px-2 py-1 text-xs text-white">Stok terbatas</span>
        )}
      </BookCover>

      <h3 className="mt-4 font-bold">{book.judul}</h3>
      <p className="text-sm text-gray-500">{book.penulis} | {namaKategori(book.kategori_id)}</p>

      <div className="mt-2 flex items-start justify-between gap-3 border-t border-amber-200 pt-2 text-sm">
        <span>
          {rupiah(book.harga)}
          <br />
          <span className="text-xs text-gray-500">Sisa stok: {book.stok}</span>
        </span>
        {status === "habis" ? (
          <span className="font-bold text-gray-400">Stok habis</span>
        ) : (
          <button onClick={() => addToCart(book)} className="text-left font-bold hover:underline">
            Tambah ke keranjang
          </button>
        )}
      </div>

      <button
        onClick={() => openBook(book.id)}
        className="mt-3 w-full border-2 border-slate-900 py-2 text-sm font-bold transition hover:bg-slate-900 hover:text-[#F6F1E4]"
      >
        Lihat detail
      </button>
    </article>
  );
}
