// Keranjang disimpan di browser (localStorage). Ini wajar tetap di client;
// yang dikirim ke backend hanya saat checkout (POST /api/orders).
// Kalau tim mau keranjang tersimpan di server, ganti dengan GET/POST/PATCH/DELETE /api/cart.
import { read, write } from "./storage";

const KEY = "keranjang";

export function loadCart() {
  // id dipaksa number supaya konsisten dengan id buku
  return read(KEY, []).map((i) => ({ ...i, id: Number(i.id) }));
}

export function saveCart(items) {
  write(KEY, items);
}
