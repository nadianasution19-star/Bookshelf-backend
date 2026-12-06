--total omzet bulan ini
SELECT SUM(total_harga) AS omzet
FROM orders
WHERE status <> 'Dibatalkan'
  AND to_char(tanggal, 'YYYY-MM') = to_char(now(), 'YYYY-MM');

--rata-rata nilai perpesanan
SELECT ROUND(AVG(total_harga)) AS rata_rata
FROM orders
WHERE status <> 'Dibatalkan'
  AND to_char(tanggal, 'YYYY-MM') = to_char(now(), 'YYYY-MM');

-- (komponen Performance)

--buku paling banyak di-wishlist (top 5)
SELECT b.id, b.judul, b.penulis, c.nama_kategori,
       COUNT(w.id_wishlist) AS jumlah_wishlist
FROM wishlists w
JOIN books b ON b.id = w.book_id
LEFT JOIN categories c ON c.id = b.kategori_id
GROUP BY b.id, b.judul, b.penulis, c.nama_kategori
ORDER BY jumlah_wishlist DESC, b.judul ASC
LIMIT 5;

--buku sering dilihat tapi jarang dibeli (views vs terjual)
-- views dan terjual dihitung di CTE terpisah supaya tidak saling mengalikan baris
-- pesanan Dibatalkan tidak dihitung terjual; minimal 5 views agar persentase bermakna
WITH dilihat AS (
  SELECT book_id, COUNT(*) AS jumlah_dilihat
  FROM book_views
  GROUP BY book_id
),
terjual AS (
  SELECT oi.book_id, SUM(oi.jumlah) AS jumlah_terjual
  FROM order_items oi
  JOIN orders o ON o.id_order = oi.order_id
  WHERE o.status <> 'Dibatalkan'
  GROUP BY oi.book_id
)
SELECT b.id, b.judul, d.jumlah_dilihat,
       COALESCE(t.jumlah_terjual, 0) AS jumlah_terjual,
       ROUND(COALESCE(t.jumlah_terjual, 0) * 100.0 / d.jumlah_dilihat, 1) AS konversi_persen
FROM books b
JOIN dilihat d ON d.book_id = b.id
LEFT JOIN terjual t ON t.book_id = b.id
WHERE d.jumlah_dilihat >= 5
ORDER BY konversi_persen ASC, d.jumlah_dilihat DESC, b.judul ASC
LIMIT 5;

-- pesanan dan omzet per bulan (tren Okt-Des)
SELECT to_char(tanggal, 'YYYY-MM') AS bulan,
       COUNT(*)                    AS jumlah_pesanan,
       SUM(total_harga)            AS omzet
FROM orders
WHERE status <> 'Dibatalkan'
  AND tanggal >= '2026-10-01'
GROUP BY to_char(tanggal, 'YYYY-MM')
ORDER BY bulan;

-- jumlah pelanggan baru bulan ini
SELECT COUNT(*) AS pelanggan_baru
FROM users
WHERE user_privilege = 'customer'
  AND to_char(created_at, 'YYYY-MM') = to_char(now(), 'YYYY-MM');