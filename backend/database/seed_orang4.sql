-- Data ulasan (reviews). Jalankan SEKALI setelah seed.sql.
-- Kalau perlu diulang: jalankan  DELETE FROM reviews;  lebih dulu supaya tidak dobel.
-- Syarat: users 2-10 dan books 1-24 sudah ada (dari seed.sql).
-- Satu pasangan (buku, user) hanya muncul sekali.

INSERT INTO reviews (book_id, user_id, rating, komentar, created_at) VALUES
  (1,  2,  5, 'Ceritanya menyentuh dan sulit untuk berhenti membaca.',           '2026-10-09 19:20:00'),
  (1,  3,  5, 'Salah satu novel terbaik yang pernah saya baca.',                  '2026-10-21 20:05:00'),
  (1,  5,  4, 'Alurnya kuat, hanya bagian tengah terasa agak lambat.',            '2026-11-03 15:40:00'),
  (3,  6,  4, 'Penjelasannya runtut dan mudah diikuti pemula.',                   '2026-10-27 13:10:00'),
  (3,  7,  5, 'Sangat membantu untuk belajar, contoh-contohnya jelas.',           '2026-11-08 09:45:00'),
  (8,  2,  4, 'Isinya padat dan langsung bisa dipraktikkan.',                     '2026-10-14 21:30:00'),
  (8,  8,  3, 'Bagus, tapi beberapa bagian terlalu teoretis.',                    '2026-11-16 18:00:00'),
  (9,  9,  5, 'Layak dikoleksi, kualitas cetak dan isinya sangat baik.',          '2026-11-20 11:25:00'),
  (16, 3,  4, 'Pembahasannya relevan dengan kondisi sekarang.',                   '2026-10-30 17:15:00'),
  (16, 6,  5, 'Wawasan baru yang membuat saya mengubah cara kerja.',              '2026-11-11 08:50:00'),
  (17, 5,  4, 'Ringan dibaca dan cocok untuk bacaan santai.',                     '2026-10-18 16:20:00'),
  (17, 7,  3, 'Cukup menghibur, tetapi akhirnya kurang berkesan.',                '2026-11-25 20:40:00'),
  (18, 2,  5, 'Lucu dan menghibur, saya baca sampai tamat dalam sehari.',         '2026-10-12 22:10:00'),
  (18, 8,  5, 'Gambarnya bagus dan ceritanya seru.',                              '2026-11-02 14:30:00'),
  (18, 9,  4, 'Seru dan ringan, cocok untuk melepas penat.',                      '2026-11-27 19:05:00'),
  (21, 3,  5, 'Buku yang bikin termotivasi untuk mulai berubah.',                 '2026-10-23 07:55:00'),
  (21, 5,  4, 'Pesan utamanya sederhana tetapi mengena.',                         '2026-11-06 12:35:00'),
  (21, 6,  4, 'Banyak insight yang bisa diterapkan dalam keseharian.',            '2026-12-01 10:20:00'),
  (22, 7,  5, 'Sangat inspiratif, saya rekomendasikan ke teman-teman.',           '2026-11-14 21:00:00'),
  (22, 4,  4, 'Bahasanya mudah dipahami dan memberi semangat.',                   '2026-12-03 09:10:00'),
  (2,  2,  3, 'Isinya lumayan, tapi saya berharap ada lebih banyak contoh.',      '2026-11-18 13:55:00'),
  (5,  8,  4, 'Penyajiannya menarik dan tidak membosankan.',                      '2026-11-22 16:45:00'),
  (10, 10, 5, 'Pengiriman cepat dan isinya sesuai harapan.',                      '2026-12-03 15:30:00'),
  (12, 9,  4, 'Cocok untuk yang baru mulai belajar bidang ini.',                  '2026-11-29 10:05:00');

-- OPSIONAL (sepakati dulu dengan Orang 1, karena ini mengubah data buku miliknya):
-- seed.sql menandai lebih dari 8 buku sebagai populer, padahal aturannya maksimal 8.
-- Perintah ini menyisakan 8 buku populer (id terkecil).
--
-- UPDATE books SET populer = 'tidak'
-- WHERE populer = 'ya'
--   AND id NOT IN (SELECT id FROM books WHERE populer = 'ya' ORDER BY id LIMIT 8);