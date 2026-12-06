// DASHBOARD TREN SERVICE (Orang 2, khusus admin; token dikirim otomatis oleh apiFetch)
// Dipisah dari dashboardService.js supaya tidak bentrok dengan file milik Orang 3 dan 4.
import { apiFetch } from "./api";

async function ambil(path) {
  const { ok, data } = await apiFetch(path);
  if (!ok) throw new Error(data?.pesan ?? "Gagal memuat data dashboard.");
  return data;
}

// GET /api/dashboard/tren-bulanan
// -> [{ bulan: "2026-10", label: "Okt", jumlah_pesanan, omzet }]  (3 bulan terakhir)
export const getTrenBulanan = () => ambil("/dashboard/tren-bulanan");

// GET /api/dashboard/pelanggan-baru -> angka
export const getPelangganBaru = async () => (await ambil("/dashboard/pelanggan-baru")).pelanggan_baru;
