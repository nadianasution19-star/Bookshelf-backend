const dua = (n) => String(n).padStart(2, "0");

export const rupiah = (angka) =>
  "Rp " + Number(angka || 0).toLocaleString("id-ID");

// "2026-10-14 13:08:00"
export function waktuSekarang() {
  const d = new Date();
  return (
    `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())} ` +
    `${dua(d.getHours())}:${dua(d.getMinutes())}:${dua(d.getSeconds())}`
  );
}

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

// "2026-10-13 14:12:24" -> "13 Okt 2026, 14:12"
export function formatWaktu(teks) {
  if (!teks) return "";
  const [tgl, jam] = teks.split(" ");
  const [y, m, d] = tgl.split("-");
  const [h, mnt] = jam.split(":");
  return `${parseInt(d)} ${BULAN[parseInt(m) - 1]} ${y}, ${h}:${mnt}`;
}

export const formatTanggal = (iso) =>
  new Date(iso).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" });

// "img/x.jpg" -> "/img/x.jpg" (file ada di folder public/img)
export function coverSrc(path) {
  if (!path) return "";
  if (/^(https?:)?\/\//.test(path)) return path;
  return import.meta.env.BASE_URL + path.replace(/^\/+/, "");
}

export const WARNA_COVER = ["#13203F", "#7B202B", "#2D4F3F", "#4A3A28"];

// Status stok dihitung dari jumlah stok (bukan dari field status_stok)
export function statusStok(stok) {
  if (stok <= 0) return "habis";
  if (stok <= 5) return "stok_terbatas";
  return "tersedia";
}
