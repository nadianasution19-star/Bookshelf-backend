import { useState } from "react";
import { Link } from "react-router-dom";
import { useBooks } from "../context/BooksContext";
import { createBook, updateBook, deleteBook } from "../services/bookService";
import { rupiah } from "../utils/format";
import PerformanceSection from "../components/PerformanceSection";
import PenjualanSection from "../components/PenjualanSection";

const KOSONG = { id: "", judul: "", penulis: "", harga: "", stok: "", kategori_id: 1, populer: "tidak", cover_img: "", deskripsi: "" };
const input = "w-full border-2 border-slate-900 bg-white p-2";

function FormBuku({ awal, categories, onBatal, onSimpan }) {
  const [f, setF] = useState(awal);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto border-2 border-slate-900 bg-amber-50 p-6">
        <h3 className="mb-4 text-2xl font-bold">{f.id ? "Edit Buku" : "Tambah Buku Baru"}</h3>
        <form onSubmit={(e) => { e.preventDefault(); onSimpan(f); }} className="flex flex-col gap-3">
          <div>
            <label className="block text-sm font-bold">Judul Buku</label>
            <input required value={f.judul} onChange={set("judul")} className={input} />
          </div>
          <div>
            <label className="block text-sm font-bold">Penulis</label>
            <input required value={f.penulis} onChange={set("penulis")} className={input} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold">Harga (Rp)</label>
              <input type="number" required min="0" value={f.harga} onChange={set("harga")} className={input} />
            </div>
            <div>
              <label className="block text-sm font-bold">Stok</label>
              <input type="number" required min="0" value={f.stok} onChange={set("stok")} className={input} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold">Kategori</label>
              <select value={f.kategori_id} onChange={set("kategori_id")} className={input}>
                {categories.map((k) => <option key={k.id} value={k.id}>{k.nama_kategori}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold">Buku Populer?</label>
              <select value={f.populer} onChange={set("populer")} className={input}>
                <option value="tidak">Tidak</option>
                <option value="ya">Ya</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold">URL Cover Image</label>
            <input placeholder="img/nama-file.jpg" value={f.cover_img} onChange={set("cover_img")} className={input} />
          </div>
          <div>
            <label className="block text-sm font-bold">Deskripsi</label>
            <textarea rows={3} value={f.deskripsi} onChange={set("deskripsi")} className={input} />
          </div>
          <div className="mt-4 flex justify-end gap-3">
            <button type="button" onClick={onBatal} className="border-2 border-slate-900 px-4 py-2 font-bold">Batal</button>
            <button type="submit" className="bg-slate-900 px-4 py-2 font-bold text-white hover:bg-black">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Admin() {
  const { books, categories, refresh } = useBooks();
  const [form, setForm] = useState(null); // null = tertutup

  const urut = [...books].sort((a, b) => a.id - b.id);

  async function simpan(f) {
    try {
      if (f.id) await updateBook(f.id, f);
      else await createBook(f);
      await refresh();
      setForm(null);
    } catch (err) {
      alert(err.message);
    }
  }

  async function hapus(id) {
    if (!confirm("Apakah Anda yakin ingin menghapus buku ini?")) return;
    try {
      await deleteBook(id);
      await refresh();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-6xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Kelola Data Buku</h1>
        <div className="flex items-center gap-4">
          <Link to="/katalog" className="underline">Lihat Katalog</Link>
          <button onClick={() => setForm({ ...KOSONG, kategori_id: categories[0]?.id ?? 1 })} className="bg-slate-900 px-5 py-2 font-bold text-white hover:bg-black">
            + Tambah Buku Baru
          </button>
        </div>
      </div>

<PerformanceSection />
<PenjualanSection />

      <div className="overflow-x-auto border-2 border-slate-900 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-slate-900 bg-slate-900 text-white">
              {["ID", "Judul", "Penulis", "Harga", "Stok", "Populer"].map((h) => <th key={h} className="p-3">{h}</th>)}
              <th className="p-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {urut.length === 0 && (
              <tr><td colSpan={7} className="p-4 text-center text-gray-500">Belum ada data buku.</td></tr>
            )}
            {urut.map((b) => (
              <tr key={b.id} className="border-b border-slate-300 hover:bg-amber-100">
                <td className="p-3 font-bold">{b.id}</td>
                <td className="p-3">{b.judul}</td>
                <td className="p-3">{b.penulis}</td>
                <td className="p-3">{rupiah(b.harga)}</td>
                <td className="p-3">{b.stok}</td>
                <td className="p-3 text-xs font-bold uppercase">{b.populer}</td>
                <td className="space-x-2 p-3 text-center">
                  <button onClick={() => setForm({ ...b })} className="bg-amber-600 px-3 py-1 text-xs font-bold text-white">Edit</button>
                  <button onClick={() => hapus(b.id)} className="bg-red-700 px-3 py-1 text-xs font-bold text-white">Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form && <FormBuku awal={form} categories={categories} onBatal={() => setForm(null)} onSimpan={simpan} />}
    </main>
  );
}
