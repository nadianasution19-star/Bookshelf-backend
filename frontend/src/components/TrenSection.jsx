import { useEffect, useState } from "react";
import { getTrenBulanan, getPelangganBaru } from "../services/dashboardTrenService";
import { rupiah } from "../utils/format";

// Komponen "Tren" di dashboard admin (Orang 2)
// 1) Pelanggan baru bulan ini (Overview)
// 2) Pesanan dan omzet per bulan, Okt-Des (Trend), ditampilkan sebagai grafik batang
// Pola dan gayanya mengikuti PerformanceSection.jsx dan PenjualanSection.jsx.

const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

function useData(ambil) {
  const [state, setState] = useState({ loading: true, error: "", data: null });

  useEffect(() => {
    let batal = false;
    ambil()
      .then((data) => !batal && setState({ loading: false, error: "", data }))
      .catch((err) => !batal && setState({ loading: false, error: err.message, data: null }));
    return () => { batal = true; };
  }, [ambil]);

  return state;
}

// 4745000 -> "4,7 jt"
function ringkasRupiah(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(".", ",")} jt`;
  if (n >= 1_000) return `${Math.round(n / 1_000)} rb`;
  return String(n);
}

function Kartu({ judul, keterangan, state, kosong, className = "", children }) {
  return (
    <section className={`border-2 border-slate-900 bg-white p-5 ${className}`}>
      <h3 className="text-xl font-bold">{judul}</h3>
      <p className="mb-4 text-sm text-gray-600">{keterangan}</p>
      {state.loading && <p className="text-gray-500">Memuat data...</p>}
      {state.error && <p className="font-bold text-red-700">{state.error}</p>}
      {!state.loading && !state.error && kosong && <p className="text-gray-500">Belum ada data.</p>}
      {!state.loading && !state.error && !kosong && children}
    </section>
  );
}

// Grafik batang vertikal. items: [{ label, nilai, teks, tooltip, catatan }]
export function GrafikBatang({ judul, items, warna }) {
  const maks = Math.max(1, ...items.map((i) => i.nilai));

  return (
    <div>
      <h4 className="mb-3 font-bold">{judul}</h4>
      <div className="flex h-52 items-end gap-3 border-b-2 border-slate-900 px-1">
        {items.map((it) => (
          <div
            key={it.label}
            title={it.tooltip}
            className="flex h-full flex-1 flex-col items-center justify-end"
          >
            <span className="mb-1 text-xs font-bold">{it.teks}</span>
            <div
              className={`w-full max-w-16 border-2 border-slate-900 ${warna}`}
              style={{ height: `${(it.nilai / maks) * 80}%`, minHeight: it.nilai > 0 ? 4 : 0 }}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-3 px-1 pt-2">
        {items.map((it) => (
          <div key={it.label} className="flex-1 text-center">
            <div className="text-sm font-bold">{it.label}</div>
            {it.catatan && <div className="text-xs text-gray-500">{it.catatan}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function KartuPelangganBaru({ jumlah, bulan }) {
  return (
    <div>
      <p className="text-7xl leading-none font-bold text-amber-700">{jumlah}</p>
      <p className="mt-3 font-bold">pelanggan baru{bulan ? ` di ${bulan}` : " bulan ini"}</p>
      <p className="mt-1 text-sm text-gray-600">
        {jumlah === 0
          ? "Belum ada pelanggan yang mendaftar bulan ini."
          : "Akun customer yang mendaftar pada bulan berjalan."}
      </p>
    </div>
  );
}

export default function TrenSection() {
  const tren = useData(getTrenBulanan);
  const pelanggan = useData(getPelangganBaru);

  const data = tren.data ?? [];
  const bulanIni = data.length
    ? `${NAMA_BULAN[Number(data[data.length - 1].bulan.slice(5, 7)) - 1]} ${data[data.length - 1].bulan.slice(0, 4)}`
    : "";
  const catatan = (i) => (i === data.length - 1 ? "(berjalan)" : "");

  const itemOmzet = data.map((r, i) => ({
    label: r.label,
    nilai: r.omzet,
    teks: ringkasRupiah(r.omzet),
    tooltip: `${r.label} ${r.bulan.slice(0, 4)}: ${rupiah(r.omzet)}`,
    catatan: catatan(i),
  }));
  const itemPesanan = data.map((r, i) => ({
    label: r.label,
    nilai: r.jumlah_pesanan,
    teks: String(r.jumlah_pesanan),
    tooltip: `${r.label} ${r.bulan.slice(0, 4)}: ${r.jumlah_pesanan} pesanan`,
    catatan: catatan(i),
  }));

  const totalPesanan = data.reduce((n, r) => n + r.jumlah_pesanan, 0);
  const totalOmzet = data.reduce((n, r) => n + r.omzet, 0);

  return (
    <div className="mb-8">
      <h2 className="mb-4 text-2xl font-bold">Tren Penjualan dan Pelanggan</h2>
      <div className="grid gap-6 lg:grid-cols-3">
        <Kartu
          judul="Pelanggan Baru"
          keterangan="Jumlah customer yang mendaftar pada bulan berjalan."
          state={pelanggan}
          kosong={pelanggan.data === null}
        >
          <KartuPelangganBaru jumlah={pelanggan.data} bulan={bulanIni} />
        </Kartu>

        <Kartu
          className="lg:col-span-2"
          judul="Pesanan dan Omzet per Bulan"
          keterangan="Tiga bulan terakhir (pesanan dibatalkan tidak dihitung). Arahkan kursor ke batang untuk melihat nilai lengkap."
          state={tren}
          kosong={data.length === 0}
        >
          <div className="grid gap-8 sm:grid-cols-2">
            <GrafikBatang judul="Omzet (Rupiah)" items={itemOmzet} warna="bg-amber-600" />
            <GrafikBatang judul="Jumlah Pesanan" items={itemPesanan} warna="bg-slate-900" />
          </div>
          <p className="mt-5 border-t border-slate-300 pt-3 text-sm text-gray-600">
            Total 3 bulan: <b className="text-slate-900">{totalPesanan} pesanan</b> dengan omzet{" "}
            <b className="text-slate-900">{rupiah(totalOmzet)}</b>.
          </p>
        </Kartu>
      </div>
    </div>
  );
}
