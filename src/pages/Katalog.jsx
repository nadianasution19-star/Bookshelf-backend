import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useBooks } from "../context/BooksContext";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import { formatWaktu, rupiah } from "../utils/format";
import BookCard from "../components/BookCard";

const URUTAN = {
  terbaru: "Terbaru",
  termurah: "Harga termurah",
  termahal: "Harga termahal",
  judul: "Judul A-Z",
};

function sortBooks(list, urut) {
  const arr = [...list];
  if (urut === "terbaru") arr.sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (urut === "termurah") arr.sort((a, b) => a.harga - b.harga);
  if (urut === "termahal") arr.sort((a, b) => b.harga - a.harga);
  if (urut === "judul") arr.sort((a, b) => a.judul.localeCompare(b.judul));
  return arr;
}

function WishlistSection() {
  const { books, namaKategori } = useBooks();
  const { user } = useAuth();
  const { items, toggle } = useWishlist();

  const daftar = items
    .map((w) => ({ w, b: books.find((x) => x.id === w.book_id) }))
    .filter((x) => x.b);
  const total = daftar.reduce((n, x) => n + x.b.harga, 0);

  return (
    <section id="wishlist" className="py-8">
      <h2 className="mb-1 text-2xl font-bold">Buku Dipilih ({daftar.length})</h2>
      <p className="mb-1 text-slate-700">Buku yang kamu tandai lewat tombol Tambah ke Wishlist.</p>
      <p className="mb-4 text-sm text-slate-600">
        {user ? (
          <>ID Pelanggan: <strong>{user.id_user}</strong> ({user.nama_lengkap})</>
        ) : (
          <>Belum login. <Link to="/login" className="underline">Login dulu</Link> untuk memakai wishlist.</>
        )}
      </p>

      <ul>
        {daftar.length === 0 ? (
          <li className="border-2 border-dashed border-amber-300 p-8 text-center">
            Belum ada buku dipilih. Buka detail buku lalu klik Tambah ke Wishlist.
          </li>
        ) : (
          daftar.map(({ w, b }) => (
            <li key={w.id_wishlist} className="flex items-center justify-between gap-4 border-b border-amber-200 py-3">
              <div>
                <p className="font-bold">{b.judul}</p>
                <p className="text-sm text-gray-500">{b.penulis} | {namaKategori(b.kategori_id)}</p>
                <p className="mt-1 text-xs text-slate-500">Ditambahkan {formatWaktu(w.added_at)}</p>
              </div>
              <div className="text-right text-sm">
                <p className="font-bold">{rupiah(b.harga)}</p>
                <button onClick={() => toggle(b.id)} className="mt-2 border-2 border-red-700 bg-red-700 px-3 py-1 text-sm font-bold text-white transition hover:border-red-800 hover:bg-red-800">
                  Hapus
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
      {daftar.length > 0 && <p className="mt-4 font-bold">Total: {rupiah(total)}</p>}
    </section>
  );
}

export default function Katalog() {
  const { books, categories } = useBooks();
  const [params, setParams] = useSearchParams();

  const [kataKunci, setKataKunci] = useState("");
  const [tahun, setTahun] = useState("0");
  const [urut, setUrut] = useState("terbaru");

  // Kategori aktif disimpan di URL (?kategori=Novel) supaya link dari beranda langsung bekerja
  const namaParam = params.get("kategori");
  const kategoriId = categories.find((k) => k.nama_kategori === namaParam)?.id ?? 0;

  function pilihKategori(id) {
    const k = categories.find((x) => x.id === id);
    setParams(k ? { kategori: k.nama_kategori } : {}, { replace: true });
  }

  const daftarTahun = useMemo(
    () => [...new Set(books.map((b) => b.tahun_terbit))].sort((a, b) => b - a),
    [books]
  );

  const hasil = useMemo(() => {
    const kata = kataKunci.toLowerCase();
    const filtered = books.filter(
      (b) =>
        (b.judul.toLowerCase().includes(kata) || b.penulis.toLowerCase().includes(kata)) &&
        (kategoriId === 0 || b.kategori_id === kategoriId) &&
        (tahun === "0" || b.tahun_terbit === Number(tahun))
    );
    return sortBooks(filtered, urut);
  }, [books, kataKunci, kategoriId, tahun, urut]);

  function reset() {
    setKataKunci("");
    setTahun("0");
    setUrut("terbaru");
    pilihKategori(0);
  }

  const itemKategori = (id, nama) => (
    <li key={id} className="border-b border-amber-200">
      <button
        onClick={() => pilihKategori(id)}
        className={`w-full py-3 text-left ${
          id === kategoriId ? "border-l-4 border-amber-600 pl-3 font-bold" : "pl-4"
        }`}
      >
        {nama}
      </button>
    </li>
  );

  return (
    <main className="mx-auto max-w-6xl px-5">
      <section className="border-b-4 border-double border-amber-600 py-12">
        <p className="mb-3 text-sm tracking-widest text-amber-700 uppercase">Koleksi pilihan</p>
        <h1 className="max-w-3xl text-4xl font-bold md:text-5xl">Semua buku di Bookshelf</h1>
      </section>

      <section id="katalog" className="grid gap-8 py-10 md:grid-cols-[220px_1fr]">
        <aside>
          <h2 className="mb-3 text-xl font-bold">Kategori</h2>
          <ul>
            {itemKategori(0, "Semua")}
            {categories.map((k) => itemKategori(k.id, k.nama_kategori))}
          </ul>
        </aside>

        <div>
          <h2 className="mb-4 text-xl font-bold">{URUTAN[urut]}</h2>

          <div className="mb-3 grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={kataKunci}
              onChange={(e) => setKataKunci(e.target.value)}
              placeholder="Cari judul atau penulis"
              className="border-2 border-slate-900 bg-white px-4 py-3 sm:col-span-3"
            />
            <select value={tahun} onChange={(e) => setTahun(e.target.value)} className="border-2 border-slate-900 bg-white px-3 py-3">
              <option value="0">Semua tahun</option>
              {daftarTahun.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select value={urut} onChange={(e) => setUrut(e.target.value)} className="border-2 border-slate-900 bg-white px-3 py-3">
              {Object.entries(URUTAN).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
            </select>
            <button onClick={reset} className="border-2 border-slate-900 px-3 py-3 font-bold hover:bg-slate-900 hover:text-[#F6F1E4]">
              Reset filter
            </button>
          </div>

          <p className="mb-6 text-sm text-slate-600">Menampilkan {hasil.length} dari {books.length} buku</p>

          <div className="grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {hasil.map((b) => <BookCard key={b.id} book={b} />)}
          </div>

          {hasil.length === 0 && (
            <p className="py-16 text-center text-slate-600">Buku tidak ditemukan. Ubah kata kunci atau reset filter.</p>
          )}
        </div>
      </section>

      <WishlistSection />
    </main>
  );
}
