INSERT INTO reviews (book_id, user_id, rating, komentar, created_at) VALUES
  (1,  2,  5, 'SEDIH KALEEEEEEEEEEE', '2025-02-15 19:20:56'),
  (1,  3,  5, 'jujur enakan novelnya dari filmnya BYK SCENE YG GA DIMASUKIN', '2026-10-21 20:05:327'),
  (1,  5,  4, 'kirain novel romance :D, kena prank gw', '2026-11-03 15:40:345'),
  (8,  2,  4, 'ringan tp deep', '2026-10-14 21:39:973'),
  (8,  8,  3, 'cocok utk buat dibaca sekeluarga, kataku', '2026-11-16 18:00:00'),
  (9,  6,  4, 'okelah, tp ak terlalu tidak pintar utk buku se teoretis ini', '2026-10-27 13:10:00'),
  (9,  7,  5, 'update abis baca : serius ngasih nama var', '2026-11-08 09:45:83'),
  (9,  9,  5, 'mantapla utk aku anak ilkom', '2026-11-20 11:25:00'),
  (16, 3,  4, 'cucok buat yg kerja ato lg bangun usaha, byk soal kepemimpinan', '2026-10-30 17:15:00'),
  (16, 6,  5, 'agak tebel, tp isinya jelas', '2026-11-11 08:50:00'),
  (17, 5,  4, 'Luffy ku cintaku', '2026-03-18 16:24:03'),
  (17, 7,  3, 'setelah baca memang gabisa bedain ayap sama lufi', '2026-11-25 20:40:00'),
  (18, 2,  5, 'kutamatin sehari iya, nostalgia', '2026-10-12 22:10:00'),
  (18, 8,  5, 'worth untuk terkenal', '2026-11-02 14:30:00'),
  (18, 9,  4, 'naruto kecilnya nakal ya', '2026-11-27 19:05:00'),
  (21, 3,  5, 'Mulai sekarang aku harus berubah (efek baca buku ini)', '2026-10-23 07:55:00'),
  (21, 5,  4, 'ini keproduktifannya menggambarkan my life (aku bohong)', '2026-11-06 12:35:00'),
  (21, 6,  4, 'Banyak insight yang bisa diterapkan dalam keseharian.', '2026-12-01 10:20:00'),
  (22, 7,  5, 'jadi lebih tenang kalau lagi pusing', '2026-11-14 21:00:00'),
  (22, 4,  4, 'bahasanya santai, ga berat kek buku2 filsafat biasanya', '2026-12-03 09:10:00'),
  (2,  2,  3, 'dari dulu cuma baca filmnya, rupanya bukunya lebih mantap', '2026-11-18 13:55:00'),
  (5,  8,  4, 'cocok buat mahasiswa yg lagi stres projek, mindset bro', '2026-11-22 16:45:00'),
  (10, 10, 5, 'enak dibaca per bab, gaharus berurutan', '2026-12-03 15:30:00'),
  (12, 9,  4, 'berat tapi isinya gold, ea. tp bukan buat pemula ya', '2026-11-29 10:05:00');

UPDATE books SET populer = 'tidak'
WHERE populer = 'ya'
  AND id NOT IN (SELECT id FROM books WHERE populer = 'ya' ORDER BY id LIMIT 8);