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