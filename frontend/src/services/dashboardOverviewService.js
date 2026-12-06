// DASHBOARD OVERVIEW SERVICE (Orang 1, khusus admin; token dikirim otomatis oleh apiFetch)
// Dipisah dari dashboardService.js supaya tidak bentrok dengan file milik Orang 3 dan 4.
import { apiFetch } from "./api";

async function ambil(path) {
  const { ok, data } = await apiFetch(path);
  if (!ok) throw new Error(data?.pesan ?? "Gagal memuat data dashboard.");
  return data;
}

// GET /api/dashboard/omzet-bulan-ini
// -> { omzet, jumlah_pesanan }
export const getOmzetBulanIni = () => ambil("/dashboard/omzet-bulan-ini");

// GET /api/dashboard/rata-rata-pesanan
// -> { rata_rata }
export const getRataRataPesanan = () => ambil("/dashboard/rata-rata-pesanan");
