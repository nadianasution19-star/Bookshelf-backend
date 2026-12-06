import { useEffect, useState } from "react";
import { getOmzetBulanIni, getRataRataPesanan } from "../services/dashboardOverviewService";
import { rupiah } from "../utils/format";

// Komponen "Overview" di dashboard admin (Orang 1)
// 1) Total omzet bulan ini
// 2) Rata-rata nilai per pesanan
// Pesanan Dibatalkan tidak dihitung (diatur di backend).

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

function Kartu({ judul, keterangan, state, children }) {
  return (
    <section className="border-2 border-slate-900 bg-white p-5">
      <h3 className="text-xl font-bold">{judul}</h3>
      <p className="mb-4 text-sm text-gray-600">{keterangan}</p>
      {state.loading && <p className="text-gray-500">Memuat data...</p>}
      {state.error && <p className="font-bold text-red-700">{state.error}</p>}
      {!state.loading && !state.error && state.data && children}
    </section>
  );
}

export default function OverviewSection() {
  const omzet = useData(getOmzetBulanIni);
  const rata = useData(getRataRataPesanan);

  const bulan = new Date().toLocaleString("id-ID", { month: "long", year: "numeric" });
  const jumlah = omzet.data?.jumlah_pesanan ?? 0;

  return (
    <div className="mb-8">
      <h2 className="mb-4 text-2xl font-bold">Ringkasan Bulan Ini</h2>
      <div className="grid gap-6 md:grid-cols-2">
        <Kartu
          judul="Total Omzet Bulan Ini"
          keterangan={`Jumlah nilai pesanan pada ${bulan} (pesanan dibatalkan tidak dihitung).`}
          state={omzet}
        >
          <p className="text-5xl leading-none font-bold text-amber-700">
            {rupiah(omzet.data?.omzet)}
          </p>
          <p className="mt-3 font-bold">dari {jumlah} pesanan</p>
          {jumlah === 0 && (
            <p className="mt-1 text-sm text-gray-600">Belum ada pesanan bulan ini.</p>
          )}
        </Kartu>

        <Kartu
          judul="Rata-rata Nilai per Pesanan"
          keterangan={`Rata-rata total belanja tiap pesanan pada ${bulan}.`}
          state={rata}
        >
          <p className="text-5xl leading-none font-bold text-amber-700">
            {rupiah(rata.data?.rata_rata)}
          </p>
          <p className="mt-3 font-bold">per pesanan</p>
          {jumlah === 0 && (
            <p className="mt-1 text-sm text-gray-600">Belum ada pesanan bulan ini.</p>
          )}
        </Kartu>
      </div>
    </div>
  );
}
