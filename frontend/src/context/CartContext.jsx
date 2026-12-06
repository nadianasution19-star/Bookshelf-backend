import { createContext, useContext, useState, useCallback, useMemo, useEffect } from "react";
import { loadCart, saveCart } from "../services/cartService";
import { useBooks } from "./BooksContext";
import { useToast } from "./ToastContext";
import { getToken } from "../services/authService";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { books } = useBooks();
  const { showToast } = useToast();
  const [items, setItems] = useState(loadCart);

  useEffect(() => {
    saveCart(items);
  }, [items]);

  // stok terkini selalu diambil dari data buku
  const stokDari = useCallback(
    (id) => books.find((b) => b.id === id)?.stok ?? 0,
    [books]
  );

const addToCart = useCallback(
  (buku) => {
    if (!getToken()) {
      alert("Silakan login dulu untuk menambah buku ke keranjang.");
      window.location.assign(import.meta.env.BASE_URL + "login");   // langsung ke halaman login
      return false;
    }

    const ada = items.find((i) => i.id === buku.id);
      setItems((prev) =>
        ada
          ? prev.map((i) => (i.id === buku.id ? { ...i, jumlah: i.jumlah + 1 } : i))
          : [
              ...prev,
              {
                id: buku.id,
                judul: buku.judul,
                penulis: buku.penulis,
                harga: buku.harga,
                gambar: buku.cover_img || "",
                jumlah: 1,
              },
            ]
      );
      showToast(`"${buku.judul}" ditambahkan ke keranjang`);
      return true;
    },
    [items, showToast]
  );

  // return string peringatan ("" kalau aman)
  const ubahJumlah = useCallback(
    (id, selisih) => {
      const item = items.find((i) => i.id === id);
      if (!item) return "";
      const stok = stokDari(id);
      if (selisih > 0 && item.jumlah + selisih > stok) {
        return `Stok "${item.judul}" hanya tersisa ${stok}.`;
      }
      setItems((prev) =>
        prev
          .map((i) => (i.id === id ? { ...i, jumlah: i.jumlah + selisih } : i))
          .filter((i) => i.jumlah >= 1)
      );
      return "";
    },
    [items, stokDari]
  );

  const hapusItem = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const kosongkan = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      stokDari,
      addToCart,
      ubahJumlah,
      hapusItem,
      kosongkan,
      totalItem: items.reduce((n, i) => n + i.jumlah, 0),
      totalHarga: items.reduce((n, i) => n + i.harga * i.jumlah, 0),
    }),
    [items, stokDari, addToCart, ubahJumlah, hapusItem, kosongkan]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
