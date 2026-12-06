import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useBooks } from "../context/BooksContext";
import { createBook, updateBook, deleteBook } from "../services/bookService";
import { ambilSemuaPesanan, ubahStatusPesanan, ambilOperasional } from "../services/orderService";
import { formatTanggal, rupiah } from "../utils/format";
import PerformanceSection from "../components/PerformanceSection";
import PenjualanSection from "../components/PenjualanSection";
import TrenSection from "../components/TrenSection";
import OverviewSection from "../components/OverviewSection";

/* ===================== KELOLA BUKU ===================== */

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

/* ===================== KELOLA PESANAN ===================== */

const STATUS = ["Diproses", "Dikirim", "Selesai", "Dibatalkan"];

const warnaStatus = {
  Diproses: "bg-amber-100 text-amber-900",
  Dikirim: "bg-blue-100 text-blue-900",
  Selesai: "bg-green-100 text-green-900",
  Dibatalkan: "bg-red-100 text-red-900",
};

const labelStok = { habis: "Habis", stok_terbatas: "Stok terbatas" };

function PanelOperasional({ data }) {
  if (!data) return null;
  const { pesanan_tertunda: tertunda, stok_bermasalah: stok } = data;

  return (
    <section className="mb-10 grid gap-6 lg:grid-cols-2">
      <div className="rounded-lg bg-white p-5 shadow">
        <h2 className="mb-1 text-lg font-bold">Pesanan Diproses &gt; 2 hari</h2>
        <p className="mb-3 text-sm text-slate-600">Perlu segera dikirim atau dihubungi pembelinya.</p>
        {tertunda.length === 0 ? (
          <p className="text-sm text-slate-500">Tidak ada pesanan tertunda.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {tertunda.map((p) => (
              <li key={p.id_order} className="flex justify-between gap-3 border-b pb-2">
                <span>
                  <strong>BS-{p.id_order}</strong> · {p.nama_pembeli}
                  <span className="block text-slate-500">{p.telepon || "tanpa telepon"}</span>
                </span>
                <span className="shrink-0 text-right font-semibold text-red-700">{p.hari_tertunda} hari</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-lg bg-white p-5 shadow">
        <h2 className="mb-1 text-lg font-bold">Stok menipis atau habis</h2>
        <p className="mb-3 text-sm text-slate-600">Buku yang perlu di-restock.</p>
        {stok.length === 0 ? (
          <p className="text-sm text-slate-500">Semua stok aman.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {stok.map((b) => (
              <li key={b.id} className="flex justify-between gap-3 border-b pb-2">
                <span>{b.judul}</span>
                <span className={`shrink-0 font-semibold ${b.status_stok === "habis" ? "text-red-700" : "text-amber-700"}`}>
                  {labelStok[b.status_stok] || b.status_stok} ({b.stok})
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function KelolaPesanan() {
  const [pesanan, setPesanan] = useState([]);
  const [operasional, setOperasional] = useState(null);
  const [error, setError] = useState("");
  const [pesan, setPesan] = useState("");
  const [loadingId, setLoadingId] = useState(null);
  const [filter, setFilter] = useState("Semua");

  async function muat() {
    try {
      const [semua, op] = await Promise.all([ambilSemuaPesanan(), ambilOperasional()]);
      setPesanan(semua);
      setOperasional(op);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { muat(); }, []);

  async function ganti(p, statusBaru) {
    if (statusBaru === p.status) return;
    if (statusBaru === "Dibatalkan" && !confirm(`Batalkan pesanan BS-${p.id_order}? Stok buku akan dikembalikan.`)) return;

    setLoadingId(p.id_order);
    try {
      await ubahStatusPesanan(p.id_order, statusBaru);
      setPesan(`Status BS-${p.id_order} diubah menjadi ${statusBaru}.`);
      setError("");
      await muat();
    } catch (e) {
      setError(e.message);
      setPesan("");
    } finally {
      setLoadingId(null);
    }
  }

  const tampil = filter === "Semua" ? pesanan : pesanan.filter((p) => p.status === filter);

  return (
    <section className="mt-12 border-t border-slate-300 pt-8">
      <h2 className="mb-6 text-2xl font-bold">Kelola Pesanan</h2>

      {error && (
        <div role="alert" className="mb-6 rounded-lg border border-red-300 bg-red-50 p-4 text-red-900">{error}</div>
      )}
      {pesan && (
        <div className="mb-6 rounded-lg border border-green-300 bg-green-50 p-4 text-green-900">{pesan}</div>
      )}

      <PanelOperasional data={operasional} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-bold">Semua pesanan ({tampil.length})</h3>
        <label className="text-sm">
          Filter status:{" "}
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded border border-slate-300 bg-white px-2 py-1">
            <option>Semua</option>
            {STATUS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      </div>

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Pembeli</th>
              <th className="p-3">Tanggal</th>
              <th className="p-3">Metode</th>
              <th className="p-3 text-right">Total</th>
              <th className="p-3">Status</th>
              <th className="p-3">Ubah status</th>
            </tr>
          </thead>
          <tbody>
            {tampil.length === 0 && (
              <tr><td colSpan={7} className="p-6 text-center text-slate-500">Tidak ada pesanan.</td></tr>
            )}
            {tampil.map((p) => (
              <tr key={p.id_order} className="border-b last:border-0">
                <td className="p-3 font-semibold">BS-{p.id_order}</td>
                <td className="p-3">
                  {p.nama_pembeli}
                  <span className="block text-slate-500">{p.email || "-"}</span>
                </td>
                <td className="p-3">{formatTanggal(p.tanggal)}</td>
                <td className="p-3">{p.metode}</td>
                <td className="p-3 text-right">{rupiah(p.total_harga)}</td>
                <td className="p-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${warnaStatus[p.status] || "bg-slate-100"}`}>{p.status}</span>
                </td>
                <td className="p-3">
                  <select
                    value={p.status}
                    disabled={loadingId === p.id_order}
                    onChange={(e) => ganti(p, e.target.value)}
                    className="rounded border border-slate-300 bg-white px-2 py-1 disabled:opacity-50"
                  >
                    {STATUS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ===================== HALAMAN ADMIN ===================== */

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

      <OverviewSection />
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

      <KelolaPesanan />

      <div className="mt-10">
        <TrenSection />
      </div>

      {form && <FormBuku awal={form} categories={categories} onBatal={() => setForm(null)} onSimpan={simpan} />}
    </main>
  );
}