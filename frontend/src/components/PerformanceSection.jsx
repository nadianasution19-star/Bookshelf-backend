import { useEffect, useState } from "react";
import { getWishlistTerbanyak, getDilihatJarangDibeli } from "../services/dashboardService";

// Komponen "Performance" di dashboard admin
// 1) Buku paling banyak di-wishlist
// 2) Buku sering dilihat tapi jarang dibeli (views vs terjual)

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

export default function PerformanceSection() {
  const wishlist = useData(getWishlistTerbanyak);
  const views = useData(getDilihatJarangDibeli);

  const maksWishlist = Math.max(1, ...wishlist.data.map((b) => b.jumlah_wishlist));
  const maksViews = Math.max(1, ...views.data.map((b) => b.jumlah_dilihat));

  return (
    <div className="mb-8">
      <h2 className="mb-4 text-2xl font-bold">Performance Buku</h2>
      <div className="grid gap-6 md:grid-cols-2">
        <Kartu
          judul="Paling Banyak di-Wishlist"
          keterangan="5 buku yang paling banyak dimasukkan pelanggan ke wishlist."
          state={wishlist}
        >
          <ol className="flex flex-col gap-3">
            {wishlist.data.map((b, i) => (
              <li key={b.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-bold">{i + 1}. {b.judul}</span>
                  <span className="shrink-0 text-sm font-bold">{b.jumlah_wishlist} wishlist</span>
                </div>
                <div className="text-xs text-gray-600">{b.penulis} · {b.nama_kategori}</div>
                <div className="mt-1 h-3 border border-slate-900 bg-amber-50">
                  <div className="h-full bg-amber-600" style={{ width: `${(b.jumlah_wishlist / maksWishlist) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        </Kartu>

        <Kartu
          judul="Sering Dilihat, Jarang Dibeli"
          keterangan="Buku dengan minimal 5 views, diurutkan dari konversi (terjual ÷ dilihat) terendah."
          state={views}
        >
          <ol className="flex flex-col gap-3">
            {views.data.map((b, i) => (
              <li key={b.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-bold">{i + 1}. {b.judul}</span>
                  <span className="shrink-0 bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                    konversi {b.konversi_persen}%
                  </span>
                </div>
                <div className="mt-1 h-3 border border-slate-900 bg-amber-50">
                  <div className="h-full bg-slate-900" style={{ width: `${(b.jumlah_dilihat / maksViews) * 100}%` }} />
                </div>
                <div className="mt-1 h-3 border border-slate-900 bg-amber-50">
                  <div className="h-full bg-amber-600" style={{ width: `${(b.jumlah_terjual / maksViews) * 100}%` }} />
                </div>
                <div className="mt-1 text-xs text-gray-600">
                  <span className="font-bold">■</span> dilihat {b.jumlah_dilihat}x ·{" "}
                  <span className="font-bold text-amber-600">■</span> terjual {b.jumlah_terjual}
                </div>
              </li>
            ))}
          </ol>
        </Kartu>
      </div>
    </div>
  );
}