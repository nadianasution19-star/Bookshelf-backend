import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useBooks } from "../context/BooksContext";
import { getOrders, createOrder, clearOrders, resetStok } from "../services/orderService";
import { coverSrc, formatTanggal, rupiah } from "../utils/format";
import { useEffect } from "react";

const field = "w-full rounded border border-slate-300 px-3 py-2 focus:outline-2 focus:outline-amber-500";

function validasi({ nama, telepon, alamat }) {
  return {
    nama: nama.trim().length < 3 ? "Nama minimal 3 huruf." : "",
    telepon: /^(\+62|62|0)\d{8,13}$/.test(telepon.trim()) ? "" : "Nomor telepon tidak valid. Contoh: 081234567890.",
    alamat: alamat.trim().length < 10 ? "Alamat minimal 10 karakter." : "",
  };
}

function ItemKeranjang({ item, onPeringatan }) {
  const { stokDari, ubahJumlah, hapusItem } = useCart();
  const [gagal, setGagal] = useState(false);
  const stok = stokDari(item.id);

  return (
    <li className="flex gap-4 rounded-lg bg-white p-4 shadow">
      <img
        src={coverSrc(item.gambar)}
        alt={`Sampul ${item.judul}`}
        onError={() => setGagal(true)}
        className={`h-28 w-20 shrink-0 rounded bg-slate-200 object-cover ${gagal ? "invisible" : ""}`}
      />
      <div className="flex flex-1 flex-col justify-between">
        <div>
          <h3 className="font-bold">{item.judul}</h3>
          <p className="text-sm text-slate-600">{item.penulis}</p>
          <p className="mt-1 text-sm">{rupiah(item.harga)} <span className="text-slate-500">· stok {stok}</span></p>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Kurangi jumlah" onClick={() => onPeringatan(ubahJumlah(item.id, -1))} className="h-8 w-8 rounded border border-slate-300 hover:bg-slate-100">−</button>
            <span className="w-6 text-center">{item.jumlah}</span>
            <button type="button" aria-label="Tambah jumlah" disabled={item.jumlah >= stok} onClick={() => onPeringatan(ubahJumlah(item.id, 1))} className="h-8 w-8 rounded border border-slate-300 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40">+</button>
          </div>
          <p className="font-semibold">{rupiah(item.harga * item.jumlah)}</p>
          <button type="button" onClick={() => { hapusItem(item.id); onPeringatan(""); }} className="text-sm text-red-700 underline">Hapus</button>
        </div>
      </div>
    </li>
  );
}

function FormCheckout({ onSukses, onPeringatan }) {
  const { items, kosongkan } = useCart();
  const { refresh } = useBooks();
  const [form, setForm] = useState({ nama: "", telepon: "", alamat: "", metode: "Transfer bank" });
  const [err, setErr] = useState({});

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const hasil = validasi(form);
    setErr(hasil);
    if (hasil.nama || hasil.telepon || hasil.alamat) return;

    try {
      const pesanan = await createOrder({
        pembeli: { nama: form.nama.trim(), telepon: form.telepon.trim(), alamat: form.alamat.trim() },
        metode: form.metode,
        items,
      });
      kosongkan();
      await refresh(); // stok buku sudah berkurang
      onPeringatan("");
      onSukses(pesanan.id);
    } catch (error) {
      onPeringatan(error.message);
    }
  }

  return (
    <form onSubmit={submit} id="formCheckout" noValidate className="rounded-lg bg-white p-5 shadow">
      <h2 className="mb-4 text-xl font-bold">Data pengiriman</h2>

      <div className="mb-4">
        <label htmlFor="nama" className="mb-1 block text-sm font-semibold">Nama penerima</label>
        <input id="nama" autoFocus autoComplete="name" value={form.nama} onChange={set("nama")} className={field} />
        {err.nama && <p className="mt-1 text-sm text-red-700">{err.nama}</p>}
      </div>
      <div className="mb-4">
        <label htmlFor="telepon" className="mb-1 block text-sm font-semibold">Nomor telepon</label>
        <input id="telepon" type="tel" inputMode="numeric" placeholder="08xxxxxxxxxx" value={form.telepon} onChange={set("telepon")} className={field} />
        {err.telepon && <p className="mt-1 text-sm text-red-700">{err.telepon}</p>}
      </div>
      <div className="mb-4">
        <label htmlFor="alamat" className="mb-1 block text-sm font-semibold">Alamat lengkap</label>
        <textarea id="alamat" rows={3} value={form.alamat} onChange={set("alamat")} className={field} />
        {err.alamat && <p className="mt-1 text-sm text-red-700">{err.alamat}</p>}
      </div>
      <div className="mb-5">
        <label htmlFor="metode" className="mb-1 block text-sm font-semibold">Metode pembayaran</label>
        <select id="metode" value={form.metode} onChange={set("metode")} className={`${field} bg-white`}>
          <option>Transfer bank</option>
          <option>E-wallet</option>
          <option>Bayar di tempat (COD)</option>
        </select>
      </div>
      <button type="submit" className="w-full rounded bg-amber-500 py-2 font-semibold text-slate-900 hover:bg-amber-400">Buat pesanan</button>
    </form>
  );
}

function PanelKeranjang({ onSukses }) {
  const { items, totalItem, totalHarga, kosongkan } = useCart();
  const [peringatan, setPeringatan] = useState("");
  const [tampilForm, setTampilForm] = useState(false);

  if (items.length === 0) {
    return (
      <section className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="mb-2 text-lg font-semibold">Keranjangmu masih kosong</p>
        <p className="mb-5 text-slate-600">Pilih buku dari koleksi, lalu tambahkan ke keranjang.</p>
        <Link to="/katalog" className="inline-block rounded bg-slate-900 px-5 py-2 text-[#F6F1E4] hover:bg-slate-700">Lihat koleksi buku</Link>
      </section>
    );
  }

  return (
    <>
      <p className="mb-6 text-slate-600">{items.length} judul buku di keranjangmu</p>

      {peringatan && (
        <div role="alert" className="mb-6 rounded-lg border border-red-300 bg-red-50 p-4 text-red-900">{peringatan}</div>
      )}

      <section className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-8">
          <ul className="space-y-4">
            {items.map((i) => <ItemKeranjang key={i.id} item={i} onPeringatan={setPeringatan} />)}
          </ul>
          {tampilForm && <FormCheckout onSukses={onSukses} onPeringatan={setPeringatan} />}
        </div>

        <aside className="h-fit rounded-lg bg-white p-5 shadow lg:sticky lg:top-28">
          <h2 className="mb-4 text-xl font-bold">Ringkasan pesanan</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt>Jumlah buku</dt><dd>{totalItem}</dd></div>
            <div className="flex justify-between border-t pt-3 text-base font-bold"><dt>Total harga</dt><dd>{rupiah(totalHarga)}</dd></div>
          </dl>
          <button type="button" onClick={() => { setTampilForm(true); setTimeout(() => document.getElementById("formCheckout")?.scrollIntoView({ behavior: "smooth" }), 50); }} className="mt-5 w-full rounded bg-slate-900 py-2 font-semibold text-[#F6F1E4] hover:bg-slate-700">
            Checkout
          </button>
          <button type="button" onClick={() => { if (confirm("Kosongkan semua buku dari keranjang?")) { kosongkan(); setPeringatan(""); } }} className="mt-2 w-full rounded border border-slate-300 py-2 text-sm hover:bg-slate-100">
            Kosongkan keranjang
          </button>
          <Link to="/katalog" className="mt-4 block text-center text-sm underline">Lanjut belanja</Link>
        </aside>
      </section>
    </>
  );
}

function PanelRiwayat({ idBaru }) {
  const { refresh } = useBooks();
  const [riwayat, setRiwayat] = useState([]);

  const muat = () => getOrders().then(setRiwayat);
  useEffect(() => { muat(); }, [idBaru]);

  return (
    <div className="max-w-4xl">
      {riwayat.length > 0 && <p className="mb-6 text-slate-600">{riwayat.length} pesanan</p>}

      {idBaru && riwayat.some((p) => p.id === idBaru) && (
        <div className="mb-6 rounded-lg border border-green-300 bg-green-50 p-4 text-green-900">
          Pesanan {idBaru} berhasil dibuat. Stok buku sudah dikurangi.
        </div>
      )}

      {riwayat.length === 0 && (
        <section className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="mb-2 text-lg font-semibold">Belum ada pesanan</p>
          <p className="text-slate-600">Pesanan yang kamu buat lewat checkout akan muncul di sini.</p>
        </section>
      )}

      <div className="space-y-5">
        {riwayat.map((p) => (
          <article key={p.id} className={`rounded-lg bg-white p-5 shadow ${p.id === idBaru ? "ring-2 ring-green-500" : ""}`}>
            <header className="flex flex-wrap items-start justify-between gap-2 border-b pb-3">
              <div>
                <h2 className="font-bold">{p.id}</h2>
                <p className="text-sm text-slate-600">{formatTanggal(p.tanggal)}</p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-900">{p.status}</span>
            </header>
            <ul className="my-3 space-y-1 text-sm">
              {p.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-4">
                  <span>{i.judul} <span className="text-slate-500">× {i.jumlah}</span></span>
                  <span>{rupiah(i.harga * i.jumlah)}</span>
                </li>
              ))}
            </ul>
            <div className="flex justify-between border-t pt-3 font-bold">
              <span>Total ({p.totalItem} buku)</span>
              <span>{rupiah(p.totalHarga)}</span>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              Dikirim ke {p.pembeli.nama} ({p.pembeli.telepon}), {p.pembeli.alamat}. Pembayaran: {p.metode}.
            </p>
          </article>
        ))}
      </div>

      {riwayat.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-300 pt-5">
          <button type="button" onClick={async () => { if (confirm("Hapus semua riwayat pesanan?")) { await clearOrders(); muat(); } }} className="rounded border border-slate-300 px-4 py-2 text-sm hover:bg-slate-100">
            Hapus riwayat
          </button>
          <button type="button" onClick={async () => { if (confirm("Kembalikan stok semua buku ke jumlah awal?")) { await resetStok(); await refresh(); alert("Simulasi stok sudah direset."); } }} className="rounded border border-slate-300 px-4 py-2 text-sm hover:bg-slate-100">
            Reset simulasi stok
          </button>
        </div>
      )}
    </div>
  );
}

export default function Keranjang() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get("tab") === "riwayat" ? "riwayat" : "keranjang"); // /keranjang?tab=riwayat
  const [idBaru, setIdBaru] = useState(null);

  function pilihTab(t) {
    if (t === "keranjang") setIdBaru(null);
    setTab(t);
  }

  function tabCls(t) {
    return `-mb-px border-b-2 px-1 pb-2 ${tab === t ? "border-amber-500 font-bold" : "border-transparent text-slate-600"}`;
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-5 text-3xl font-bold">Belanja saya</h1>

      <div role="tablist" className="mb-6 flex gap-6 border-b border-slate-300">
        <button type="button" role="tab" aria-selected={tab === "keranjang"} onClick={() => pilihTab("keranjang")} className={tabCls("keranjang")}>Keranjang</button>
        <button type="button" role="tab" aria-selected={tab === "riwayat"} onClick={() => pilihTab("riwayat")} className={tabCls("riwayat")}>Riwayat pesanan</button>
      </div>

      {tab === "keranjang" ? (
        <PanelKeranjang onSukses={(id) => { setIdBaru(id); setTab("riwayat"); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
      ) : (
        <PanelRiwayat idBaru={idBaru} />
      )}
    </main>
  );
}
