import { useState } from "react";
import { Link } from "react-router-dom";
import { useBooks } from "../context/BooksContext";
import { useBookModal } from "../context/BookModalContext";
import { rupiah } from "../utils/format";
import BookCover from "../components/BookCover";
import { subscribe } from "../services/newsletterService";

function Newsletter() {
  const [email, setEmail] = useState("");
  const [pesan, setPesan] = useState({ teks: "", error: false });

   async function submit(e) {
    e.preventDefault();
    const v = email.trim();
    if (v === "") return setPesan({ teks: "Email belum diisi.", error: true });
    if (!v.includes("@") || !v.includes("."))
      return setPesan({ teks: "Format email belum benar. Contoh: nama@email.com", error: true });
    const { error } = await subscribe(v);
    if (error) return setPesan({ teks: error, error: true });
    setPesan({ teks: `Terima kasih! ${v} sudah terdaftar.`, error: false });
    setEmail("");
  }

  return (
    <section id="newsletter" className="py-8">
      <div className="border-2 border-slate-900 p-8">
        <h2 className="mb-2 text-3xl font-bold">Kabar buku terbaru langsung ke emailmu!</h2>
        <p className="mb-6">Daftarkan emailmu untuk menerima info buku baru dan rekomendasi pilihan^^</p>
        <form onSubmit={submit} className="flex max-w-xl flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="flex-1 border-2 border-slate-900 bg-white px-4 py-3"
          />
          <button type="submit" className="border-2 border-slate-900 bg-slate-900 px-6 py-3 font-bold text-[#F6F1E4] transition hover:border-black hover:bg-black">
            Berlangganan
          </button>
        </form>
        <p className={`mt-3 ${pesan.error ? "text-red-700" : "text-green-700"}`}>{pesan.teks}</p>
      </div>
    </section>
  );
}

export default function Home() {
  const { books, categories } = useBooks();
  const { openBook } = useBookModal();
  const populer = books.filter((b) => b.populer === "ya").slice(0, 8);

  return (
    <main className="mx-auto max-w-6xl px-5">
      <section className="border-b-4 border-double border-amber-600 py-16">
        <p className="mb-3 text-sm tracking-widest text-amber-700 uppercase">Koleksi pilihan</p>
        <h1 className="mb-6 max-w-3xl text-4xl font-bold md:text-6xl">
          "Bacaan berkualitas untuk pembaca yang cermat"
        </h1>
        <p className="mb-8 max-w-xl text-lg">
          Temukan buku fiksi, non-fiksi, hingga pengembangan diri. <br />
          Pilih, simpan ke wishlist, dan bawa pulang bacaan berikutnya!
        </p>
        <div className="flex flex-wrap gap-4">
          <Link to="/katalog" className="border-2 border-slate-900 bg-slate-900 px-6 py-3 font-bold text-[#F6F1E4] transition hover:border-black hover:bg-black">
            Jelajahi koleksi
          </Link>
          <Link to="/#newsletter" className="border-2 border-slate-900 px-6 py-3 font-bold hover:bg-slate-900 hover:text-[#F6F1E4]">
            Daftar newsletter
          </Link>
        </div>
      </section>

      <section id="kategori" className="py-12">
        <h2 className="mb-4 text-2xl font-bold">Kategori</h2>
        <div className="flex flex-wrap gap-3">
          {categories.map((k) => (
            <Link
              key={k.id}
              to={`/katalog?kategori=${encodeURIComponent(k.nama_kategori)}`}
              className="border-b border-amber-200 py-3 hover:text-amber-700"
            >
              {k.nama_kategori}
            </Link>
          ))}
        </div>
      </section>

      <section id="terpopuler" className="border-b-4 border-double border-amber-600 py-12">
        <div className="mb-8">
          <p className="mb-1 text-sm tracking-widest text-amber-700 uppercase">Rekomendasi Utama</p>
          <h2 className="text-3xl font-bold">Buku Terpopuler</h2>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {populer.map((b) => (
            <article key={b.id} className="flex flex-col justify-between border-2 border-slate-900 bg-white p-4">
              <div>
                <BookCover book={b} onClick={() => openBook(b.id)} className="mb-4">
                  <span className="absolute top-2 left-2 bg-amber-600 px-2 py-1 text-xs font-bold text-white">Populer</span>
                </BookCover>
                <h3 className="mb-1 text-lg leading-tight font-bold">{b.judul}</h3>
                <p className="mb-2 text-sm text-gray-600">{b.penulis}</p>
              </div>
              <div>
                <p className="mb-3 font-bold text-slate-900">{rupiah(b.harga)}</p>
                <button onClick={() => openBook(b.id)} className="w-full border-2 border-slate-900 bg-slate-900 py-2 text-sm font-bold text-[#F6F1E4] transition hover:bg-black">
                  Lihat Detail
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Newsletter />
    </main>
  );
}
