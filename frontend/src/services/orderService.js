import { resetStok } from "./bookService";
import { getToken } from "./authService";

const API = `${(import.meta.env.VITE_API_URL ?? "http://localhost:3000").replace(/\/$/, "")}/api`;

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...options.headers,
    },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.pesan || "Terjadi kesalahan pada server.");
  return json;
}

function keBentukFrontend(o) {
  return {
    id: "BS-" + o.id_order,
    tanggal: o.tanggal, 
    pembeli: { nama: o.nama_pembeli, telepon: o.telepon, alamat: o.alamat },
    metode: o.metode,
    items: o.items.map((i) => ({
      id: i.book_id,
      judul: i.judul,
      penulis: i.penulis,
      harga: i.harga,
      jumlah: i.jumlah,
    })),
    totalItem: o.total_item,
    totalHarga: o.total_harga,
    status: o.status,
  };
}

// GET /api/orders  (pesanan milik user yang login)
export async function getOrders() {
  const data = await request("/orders");
  return data.map(keBentukFrontend);
}

// POST /api/orders/checkout
// Validasi stok, total harga, dan pengurangan stok 
export async function createOrder({ pembeli, metode, items }) {
  const hasil = await request("/orders/checkout", {
    method: "POST",
    body: JSON.stringify({
      items: items.map((i) => ({ book_id: i.id, qty: i.jumlah })),
      nama_pembeli: pembeli.nama,
      telepon: pembeli.telepon,
      alamat: pembeli.alamat,
      metode,
    }),
  });

  return {
    id: "BS-" + hasil.id_order,
    tanggal: new Date().toISOString(),
    pembeli,
    metode,
    items: items.map(({ id, judul, penulis, harga, jumlah }) => ({ id, judul, penulis, harga, jumlah })),
    totalItem: hasil.total_item,
    totalHarga: hasil.total_harga,
    status: hasil.status,
  };
}

// ===== Khusus admin =====

// GET /api/orders/admin  (semua pesanan)
export const ambilSemuaPesanan = () => request("/orders/admin");

// PATCH /api/orders/admin/:id/status
export const ubahStatusPesanan = (idOrder, status) =>
  request(`/orders/admin/${idOrder}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

// GET /api/orders/operasional  (pesanan tertunda + stok menipis/habis)
export const ambilOperasional = () => request("/orders/operasional");

export async function clearOrders() {}
export { resetStok };