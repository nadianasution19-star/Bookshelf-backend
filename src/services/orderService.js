import { read, write, remove } from "./storage";
import { getBooks, kurangiStok, resetStok } from "./bookService";

const KEY = "riwayatPesanan";

// GET /api/orders   (backend: pesanan milik user yang login)
export async function getOrders() {
  return read(KEY, []);
}

// POST /api/orders
// body: { pembeli: {nama, telepon, alamat}, metode, items: [{id, jumlah}] }
// Backend sebaiknya: validasi stok, hitung total dari harga di database (jangan percaya harga dari client),
// kurangi stok dan simpan pesanan dalam SATU transaksi.
export async function createOrder({ pembeli, metode, items }) {
  const semuaBuku = await getBooks();

  const bermasalah = items.filter((i) => {
    const buku = semuaBuku.find((b) => b.id === i.id);
    return !buku || i.jumlah > buku.stok;
  });
  if (bermasalah.length > 0) {
    throw new Error("Stok tidak cukup untuk: " + bermasalah.map((i) => i.judul).join(", ") + ". Kurangi jumlahnya dulu.");
  }

  kurangiStok(items);

  const pesanan = {
    id: "BS-" + Date.now(),
    tanggal: new Date().toISOString(),
    pembeli,
    metode,
    items: items.map(({ id, judul, penulis, harga, jumlah }) => ({ id, judul, penulis, harga, jumlah })),
    totalItem: items.reduce((n, i) => n + i.jumlah, 0),
    totalHarga: items.reduce((n, i) => n + i.harga * i.jumlah, 0),
    status: "Diproses",
  };

  write(KEY, [pesanan, ...read(KEY, [])]);
  return pesanan;
}

// Hanya untuk simulasi
export async function clearOrders() {
  remove(KEY);
}
export { resetStok };
