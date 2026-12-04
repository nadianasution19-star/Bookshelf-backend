// DASHBOARD SERVICE (khusus admin, token dikirim otomatis oleh apiFetch)
import { apiFetch } from "./api";

async function ambil(path) {
  const { ok, data } = await apiFetch(path);
  if (!ok) throw new Error(data?.pesan ?? "Gagal memuat data dashboard.");
  return data;
}

// GET /api/dashboard/wishlist-terbanyak
// -> [{ id, judul, penulis, nama_kategori, jumlah_wishlist }]
export const getWishlistTerbanyak = () => ambil("/dashboard/wishlist-terbanyak");

// GET /api/dashboard/dilihat-jarang-dibeli
// -> [{ id, judul, jumlah_dilihat, jumlah_terjual, konversi_persen }]
export const getDilihatJarangDibeli = () => ambil("/dashboard/dilihat-jarang-dibeli");
export const getKategoriTerlaris = () => ambil("/dashboard/kategori-terlaris");
export const getBukuTerlaris = () => ambil("/dashboard/buku-terlaris");
