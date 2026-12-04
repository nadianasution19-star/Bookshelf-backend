// ============================================================
// BOOK & CATEGORY SERVICE
// Semua fungsi async -> saat backend siap, cukup ganti isinya dengan fetch().
// ============================================================
import { read, write } from "./storage";
import { booksSeed } from "../data/seed";
import { apiFetch } from "./api";
import { waktuSekarang, statusStok } from "../utils/format";

const KEY = "booksData";

function muatSemua() {
  const data = read(KEY, null);
  if (data) return data;
  write(KEY, booksSeed);
  return booksSeed;
}

export async function getCategories() {
  const { ok, data } = await apiFetch("/categories");
  if (!ok) throw new Error(data?.pesan ?? "Gagal memuat kategori");
  return data;
}

export async function getBooks() {
  const { ok, data } = await apiFetch("/books");
  if (!ok) throw new Error(data?.pesan ?? "Gagal memuat buku");
  return data;
}

// GET /api/books/:id   -> null kalau buku tidak ditemukan
export async function getBook(id) {
  const { ok, status, data } = await apiFetch(`/books/${id}`);
  if (ok) return data;
  if (status === 404) return null;
  throw new Error(data?.pesan ?? "Gagal memuat detail buku");
}

// POST /api/books   (admin)
// ============================================================
// TEMPEL di frontend/src/services/bookService.js
// Ganti HANYA tiga fungsi ini: createBook, updateBook, deleteBook.
// Setelah itu hapus fungsi batasiPopuler() dan konstanta MAKS_POPULER (sekarang dikerjakan server).
// JANGAN hapus muatSemua, kurangiStok, resetStok: itu milik Orang 5.
// ============================================================

// Hanya kirim kolom yang dibutuhkan server (form Admin juga membawa kolom lain, mis. status_stok)
function bodyBuku(p) {
  return {
    judul: p.judul,
    penulis: p.penulis,
    harga: p.harga,
    stok: p.stok,
    kategori_id: p.kategori_id,
    populer: p.populer,
    cover_img: p.cover_img,
    deskripsi: p.deskripsi,
  };
}

// POST /api/books   (admin)
export async function createBook(payload) {
  const { ok, data } = await apiFetch("/books", { method: "POST", body: bodyBuku(payload) });
  if (!ok) throw new Error(data?.pesan ?? "Gagal menambah buku");
  return data;
}

// PUT /api/books/:id   (admin)
export async function updateBook(id, payload) {
  const { ok, data } = await apiFetch(`/books/${id}`, { method: "PUT", body: bodyBuku(payload) });
  if (!ok) throw new Error(data?.pesan ?? "Gagal menyimpan perubahan buku");
  return data;
}

// DELETE /api/books/:id   (admin)
// Server membalas 409 kalau buku sudah pernah dipesan; pesannya ikut dilempar ke pemanggil.
export async function deleteBook(id) {
  const { ok, data } = await apiFetch(`/books/${id}`, { method: "DELETE" });
  if (!ok) throw new Error(data?.pesan ?? "Gagal menghapus buku");
}

// Dipakai orderService: kurangi stok setelah checkout.
// Di backend ini sebaiknya dilakukan di dalam transaksi database saat membuat pesanan.
export function kurangiStok(items) {
  const list = muatSemua().map((b) => {
    const dibeli = items.find((i) => i.id === b.id);
    if (!dibeli) return b;
    const stok = b.stok - dibeli.jumlah;
    return { ...b, stok, status_stok: statusStok(stok) };
  });
  write(KEY, list);
}

// Hanya untuk simulasi (tombol "Reset simulasi stok"). Tidak perlu dibuat di backend.
export async function resetStok() {
  const list = muatSemua().map((b) => {
    const awal = booksSeed.find((s) => s.id === b.id);
    return awal ? { ...b, stok: awal.stok, status_stok: awal.status_stok } : b;
  });
  write(KEY, list);
}

// POST /api/books/:id/views
// Server mengisi user_id dari token (tamu = kosong). Kegagalan dicatat diam-diam
// supaya tidak mengganggu pengguna yang hanya membuka detail buku.
// eslint-disable-next-line no-unused-vars
export async function recordView(bookId, userId) {
  await apiFetch(`/books/${bookId}/views`, { method: "POST" });
}
