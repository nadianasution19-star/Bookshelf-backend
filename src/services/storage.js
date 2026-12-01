// Pembungkus localStorage. Dipakai HANYA oleh file di folder services/.
// Setelah backend jadi, file ini tidak dibutuhkan lagi (kecuali untuk menyimpan token / keranjang).

export function read(key, fallback) {
  try {
    const nilai = JSON.parse(localStorage.getItem(key));
    return nilai ?? fallback;
  } catch {
    return fallback;
  }
}

export function write(key, nilai) {
  localStorage.setItem(key, JSON.stringify(nilai));
}

export function remove(key) {
  localStorage.removeItem(key);
}
