// Fungsi bersama untuk menghitung status stok.
// Dipakai oleh semua route yang mengirim data buku (daftar, detail, CRUD)
// supaya hasilnya selalu sama. Jangan dibuat ulang di file lain, cukup import.
export function statusStok(stok) {
  if (stok <= 0) return "habis";
  if (stok <= 5) return "stok_terbatas";
  return "tersedia";
}
