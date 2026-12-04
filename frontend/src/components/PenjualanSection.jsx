import { useEffect, useState } from "react";
import { getKategoriTerlaris, getBukuTerlaris } from "../services/dashboardService";
import { rupiah } from "../utils/format";

// Komponen "Penjualan" di dashboard admin
// 1) Kategori buku terlaris (Category)
// 2) 5 buku terlaris beserta rating rata-rata (Performance)
// Pola dan gayanya mengikuti PerformanceSection.jsx. Pembantu useData dan Kartu
// sengaja disalin ke sini supaya tidak mengubah file milik Orang 3.

function useData(ambil) {
  const [state, setState] = useState({ loading: true, error: "", data: [] });

  useEffect(() => {
    let batal = false;
    ambil()
      .then((data) => !batal && setState({ loading: false, error: "", data }))
      .catch((err) => !batal && setState({ loading: false, error: err.message, data: [] }));
    return () => { batal = true; };
  }, [ambil]);

  return state;
}

function Kartu({ judul, keterangan, state, children }) {
  return (
    <section className="border-2 border-slate-900 bg-white p-5">
      <h3 className="text-xl font-bold">{judul}</h3>
      <p className="mb-4 text-sm text-gray-600">{keterangan}</p>
      {state.loading && <p className="text-gray-500">Memuat data...</p>}
      {state.error && <p className="font-bold text-red-700">{state.error}</p>}
      {!state.loading && !state.error && state.data.length === 0 && (
        <p className="text-gray-500">Belum ada data.</p>
      )}
      {!state.loading && !state.error && state.data.length > 0 && children}
    </section>
  );
}

export default function PenjualanSection() {
  const kategori = useData(getKategoriTerlaris);
  const buku = useData(getBukuTerlaris);

  const maksKategori = Math.max(1, ...kategori.data.map((k) => k.jumlah_terjual));
  const maksBuku = Math.max(1, ...buku.data.map((b) => b.jumlah_terjual));

  return (
    <div className="mb-8">
      <h2 className="mb-4 text-2xl font-bold">Penjualan Buku</h2>
      <div className="grid gap-6 md:grid-cols-2">
        <Kartu
          judul="Kategori Terlaris"
          keterangan="Jumlah buku terjual dan omzet per kategori (pesanan dibatalkan tidak dihitung)."
          state={kategori}
        >
          <ol className="flex flex-col gap-3">
            {kategori.data.map((k, i) => (
              <li key={k.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-bold">{i + 1}. {k.nama_kategori}</span>
                  <span className="shrink-0 text-sm font-bold">{k.jumlah_terjual} terjual</span>
                </div>
                <div className="text-xs text-gray-600">Omzet {rupiah(k.omzet)}</div>
                <div className="mt-1 h-3 border border-slate-900 bg-amber-50">
                  <div className="h-full bg-amber-600" style={{ width: `${(k.jumlah_terjual / maksKategori) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        </Kartu>

        <Kartu
          judul="5 Buku Terlaris"
          keterangan="Buku dengan jumlah terjual terbanyak, lengkap dengan rating rata-rata ulasan."
          state={buku}
        >
          <ol className="flex flex-col gap-3">
            {buku.data.map((b, i) => (
              <li key={b.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-bold">{i + 1}. {b.judul}</span>
                  <span className="shrink-0 text-sm font-bold">{b.jumlah_terjual} terjual</span>
                </div>
                <div className="text-xs text-gray-600">
                  {b.nama_kategori} ·{" "}
                  {b.rating_rata_rata === null
                    ? "Belum ada ulasan"
                    : `⭐ ${b.rating_rata_rata.toFixed(1)} (${b.jumlah_ulasan} ulasan)`}
                </div>
                <div className="mt-1 h-3 border border-slate-900 bg-amber-50">
                  <div className="h-full bg-slate-900" style={{ width: `${(b.jumlah_terjual / maksBuku) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        </Kartu>
      </div>
    </div>
  );
}