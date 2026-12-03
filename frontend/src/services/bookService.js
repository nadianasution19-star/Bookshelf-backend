// ============================================================
// BOOK & CATEGORY SERVICE
// Semua fungsi async -> saat backend siap, cukup ganti isinya dengan fetch().
// ============================================================
import { read, write } from "./storage";
import { booksSeed } from "../data/seed";
import { apiFetch } from "./api";
import { waktuSekarang, statusStok } from "../utils/format";

const KEY = "booksData";
const MAKS_POPULER = 8;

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
export async function createBook(payload) {
  const list = muatSemua();
  const idBaru = list.reduce((maks, b) => Math.max(maks, b.id), 0) + 1;
  const stok = Number(payload.stok) || 0;

  const buku = {
    id: idBaru,
    judul: payload.judul,
    penulis: payload.penulis,
    cover_img: payload.cover_img || "",
    deskripsi: payload.deskripsi || "",
    harga: Number(payload.harga) || 0,
    kategori_id: Number(payload.kategori_id),
    populer: payload.populer,
    stok,
    status_stok: statusStok(stok),
    tahun_terbit: new Date().getFullYear(),
    tanggal_rilis: waktuSekarang().slice(0, 10),
    created_at: waktuSekarang(),
  };

  const hasil = [...list, buku];
  write(KEY, batasiPopuler(hasil, buku));
  return buku;
}

// PUT /api/books/:id   (admin)
export async function updateBook(id, payload) {
  const list = muatSemua();
  const lama = list.find((b) => b.id === Number(id));
  if (!lama) throw new Error("Buku tidak ditemukan");

  const stok = Number(payload.stok) || 0;
  const baru = {
    ...lama, // tahun_terbit, tanggal_rilis, created_at tetap dipertahankan
    judul: payload.judul,
    penulis: payload.penulis,
    cover_img: payload.cover_img || "",
    deskripsi: payload.deskripsi || "",
    harga: Number(payload.harga) || 0,
    kategori_id: Number(payload.kategori_id),
    populer: payload.populer,
    stok,
    status_stok: statusStok(stok),
  };

  const hasil = list.map((b) => (b.id === lama.id ? baru : b));
  write(KEY, lama.populer === "ya" ? hasil : batasiPopuler(hasil, baru));
  return baru;
}

// DELETE /api/books/:id   (admin)
export async function deleteBook(id) {
  write(KEY, muatSemua().filter((b) => b.id !== Number(id)));
}

// Aturan bisnis: maksimal 8 buku populer.
// Kalau buku baru ditandai populer dan sudah ada 8, populer yang paling akhir dicabut.
function batasiPopuler(list, bukuBaru) {
  if (bukuBaru.populer !== "ya") return list;
  const populer = list.filter((b) => b.populer === "ya" && b.id !== bukuBaru.id);
  if (populer.length < MAKS_POPULER) return list;
  const terakhir = populer[populer.length - 1];
  return list.map((b) => (b.id === terakhir.id ? { ...b, populer: "tidak" } : b));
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
