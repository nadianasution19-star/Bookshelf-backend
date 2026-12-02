SET TIME ZONE 'Asia/Jakarta';

--basdat
-- Kategori (nomor 1 sampai 6 dibuat otomatis sesuai urutan)
INSERT INTO categories (nama_kategori) VALUES
  ('Novel'), ('Pendidikan'), ('Teknologi'), ('Bisnis'), ('Komik'), ('Self-Growth');

-- Buku (nomor 1 sampai 24 dibuat otomatis sesuai urutan)
INSERT INTO books (judul, penulis, cover_img, deskripsi, harga, kategori_id, populer, stok, tahun_terbit, tanggal_rilis, created_at) VALUES
  ('Laut Bercerita', 'Leila S. Chudori', 'img/laut-bercerita.jpg', 'Novel tentang aktivis mahasiswa yang hilang pada masa Orde Baru.', 100000, 1, 'ya', 12, 2017, '2017-10-25', '2025-01-10 08:00:00'),
  ('Laskar Pelangi', 'Andrea Hirata', 'img/laskar-pelangi.jpg', 'Kisah sepuluh anak dari Belitung yang berjuang meraih pendidikan di sekolah sederhana dengan semangat dan mimpi besar.', 95000, 1, 'ya', 20, 2005, '2005-09-01', '2025-01-10 08:05:00'),
  ('Bumi Manusia', 'Pramoedya Ananta Toer', 'img/bumi-manusia.jpg', 'Novel sejarah tentang Minke, pribumi terpelajar, di masa kolonial Hindia Belanda dan kisahnya bersama Nyai Ontosoroh.', 125000, 1, 'ya', 8, 1980, '1980-08-25', '2025-01-10 08:10:00'),
  ('Cantik Itu Luka', 'Eka Kurniawan', 'img/cantik-itu-luka.jpg', 'Novel realisme magis tentang Dewi Ayu dan keturunannya yang diwarnai sejarah kelam, mitos, dan kutukan.', 110000, 1, 'tidak', 5, 2002, '2002-01-01', '2025-01-10 08:15:00'),
  ('Mindset: The New Psychology of Success', 'Carol S. Dweck', 'img/mindset.jpg', 'Membahas perbedaan fixed mindset dan growth mindset serta pengaruhnya terhadap belajar dan keberhasilan.', 130000, 2, 'ya', 15, 2006, '2006-02-28', '2025-01-12 10:00:00'),
  ('Sekolahnya Manusia', 'Munif Chatib', 'img/sekolahnya-manusia.jpg', 'Konsep sekolah yang menghargai keunikan tiap anak melalui pendekatan multiple intelligences.', 75000, 2, 'tidak', 9, 2009, '2009-01-01', '2025-01-12 10:05:00'),
  ('Pendidikan Kaum Tertindas', 'Paulo Freire', 'img/pendidikan-kaum-tertindas.jpg', 'Karya klasik tentang pendidikan pembebasan dan kesadaran kritis sebagai jalan melawan penindasan.', 90000, 2, 'tidak', 0, 1968, '1968-01-01', '2025-01-12 10:10:00'),
  ('Totto-chan: Gadis Cilik di Jendela', 'Tetsuko Kuroyanagi', 'img/totto-chan.jpg', 'Kisah nyata seorang anak yang dikeluarkan dari sekolah lalu menemukan sekolah impian dengan metode belajar yang menyenangkan.', 85000, 2, 'ya', 14, 1981, '1981-03-01', '2025-01-12 10:15:00'),
  ('Clean Code', 'Robert C. Martin', 'img/clean-code.jpg', 'Panduan menulis kode yang bersih, mudah dibaca, dan mudah dirawat oleh seorang software craftsman.', 450000, 3, 'ya', 6, 2008, '2008-08-01', '2025-01-11 09:00:00'),
  ('The Pragmatic Programmer', 'David Thomas, Andrew Hunt', 'img/pragmatic-programmer.jpg', 'Kumpulan tips dan filosofi praktis untuk menjadi programmer yang lebih efektif dan adaptif.', 520000, 3, 'tidak', 4, 2019, '2019-09-13', '2025-01-11 09:05:00'),
  ('Python Crash Course', 'Eric Matthes', 'img/python-crash-course.jpg', 'Pengantar pemrograman Python berbasis proyek, cocok untuk pemula yang ingin langsung praktik.', 480000, 3, 'ya', 10, 2015, '2015-11-01', '2025-01-11 09:10:00'),
  ('Designing Data-Intensive Applications', 'Martin Kleppmann', 'img/designing-data-intensive-applications.jpg', 'Panduan merancang sistem data yang andal, skalabel, dan mudah dirawat, dari database hingga stream processing.', 650000, 3, 'ya', 7, 2017, '2017-03-16', '2025-01-11 09:15:00'),
  ('Rich Dad Poor Dad', 'Robert T. Kiyosaki', 'img/rich-dad-poor-dad.jpg', 'Pelajaran tentang literasi keuangan, aset, dan cara berpikir tentang uang dari dua sosok ayah.', 99000, 4, 'ya', 25, 1997, '1997-04-01', '2025-01-13 11:00:00'),
  ('The Lean Startup', 'Eric Ries', 'img/the-lean-startup.jpg', 'Metode membangun startup dengan eksperimen cepat, validasi pasar, dan siklus build-measure-learn.', 135000, 4, 'ya', 11, 2011, '2011-09-13', '2025-01-13 11:05:00'),
  ('Zero to One', 'Peter Thiel, Blake Masters', 'img/zero-to-one.jpg', 'Panduan membangun bisnis inovatif yang menciptakan sesuatu yang baru, bukan sekadar menyalin yang sudah ada.', 115000, 4, 'tidak', 3, 2014, '2014-09-16', '2025-01-13 11:10:00'),
  ('Good to Great', 'Jim Collins', 'img/good-to-great.jpg', 'Riset tentang faktor-faktor yang membuat perusahaan biasa melompat menjadi perusahaan unggul secara berkelanjutan.', 140000, 4, 'ya', 12, 2001, '2001-10-16', '2025-01-13 11:15:00'),
  ('One Piece Vol. 1', 'Eiichiro Oda', 'img/one-piece-vol-1.jpg', 'Awal petualangan Monkey D. Luffy, bocah berkemampuan tubuh karet yang bermimpi menjadi Raja Bajak Laut.', 35000, 5, 'ya', 30, 1997, '1997-12-24', '2025-01-14 08:00:00'),
  ('Naruto Vol. 1', 'Masashi Kishimoto', 'img/naruto-vol-1.jpg', 'Kisah Naruto Uzumaki, ninja muda yang dikucilkan desanya dan bercita-cita menjadi Hokage.', 35000, 5, 'ya', 22, 1999, '1999-03-03', '2025-01-14 08:05:00'),
  ('Death Note Vol. 1', 'Tsugumi Ohba, Takeshi Obata', 'img/death-note-vol-1.jpg', 'Siswa jenius Light Yagami menemukan buku catatan yang bisa membunuh siapa pun yang namanya tertulis di dalamnya.', 38000, 5, 'ya', 4, 2004, '2004-04-02', '2025-01-14 08:10:00'),
  ('Attack on Titan Vol. 1', 'Hajime Isayama', 'img/attack-on-titan-vol-1.jpg', 'Umat manusia hidup terkurung di balik tembok raksasa demi bertahan dari serangan para Titan pemakan manusia.', 40000, 5, 'tidak', 0, 2010, '2010-03-17', '2025-01-14 08:15:00'),
  ('Atomic Habits', 'James Clear', 'img/atomic-habits.jpg', 'Cara membangun kebiasaan baik dan menghilangkan kebiasaan buruk lewat perubahan kecil yang konsisten.', 108000, 6, 'ya', 28, 2018, '2018-10-16', '2025-01-15 09:00:00'),
  ('Filosofi Teras', 'Henry Manampiring', 'img/filosofi-teras.jpg', 'Pengantar filsafat Stoa untuk mengelola emosi dan menghadapi masalah hidup sehari-hari dengan lebih tenang.', 98000, 6, 'ya', 18, 2018, '2018-09-01', '2025-01-15 09:05:00'),
  ('The 7 Habits of Highly Effective People', 'Stephen R. Covey', 'img/7-habits.jpg', 'Tujuh kebiasaan untuk menjadi pribadi yang efektif, mulai dari proaktif hingga mengasah diri secara berkelanjutan.', 120000, 6, 'tidak', 9, 1989, '1989-08-15', '2025-01-15 09:10:00'),
  ('The Subtle Art of Not Giving a F*ck', 'Mark Manson', 'img/subtle-art.jpg', 'Pendekatan jujur tentang memilih apa yang benar-benar layak dipedulikan agar hidup lebih bermakna.', 99000, 6, 'tidak', 5, 2016, '2016-09-13', '2025-01-15 09:15:00');

-- User (password_hash hanya penanda, hash asli diisi oleh bagian login)
INSERT INTO users (nama_lengkap, email, password_hash, user_privilege, created_at) VALUES
  ('Admin Bookshelf', 'admin@gmail.com',  'HASH_DUMMY', 'admin',    now() - interval '70 days'),
  ('hirono',          'hirono@gmail.com', 'HASH_DUMMY', 'customer', now() - interval '70 days'),
  ('Sari Wulandari',  'sari@gmail.com',   'HASH_DUMMY', 'customer', now() - interval '60 days'),
  ('Budi Santoso',    'budi@gmail.com',   'HASH_DUMMY', 'customer', now());

-- Pesanan: 3 pesanan lama (lebih dari 40 hari lalu) dan 3 pesanan bulan ini (tanggal = now())
INSERT INTO orders (user_id, nama_pembeli, metode, status, total_item, total_harga, tanggal) VALUES
  (2, 'hirono',         'Transfer bank',         'Selesai',    1, 450000, now() - interval '70 days'),
  (3, 'Sari Wulandari', 'E-wallet',              'Selesai',    2, 208000, now() - interval '40 days'),
  (2, 'hirono',         'Bayar di tempat (COD)', 'Diproses',   2,  70000, now() - interval '45 days'),
  (3, 'Sari Wulandari', 'Transfer bank',         'Selesai',    2, 229000, now()),
  (2, 'hirono',         'E-wallet',              'Dikirim',    2, 485000, now()),
  (4, 'Budi Santoso',   'Transfer bank',         'Dibatalkan', 1, 115000, now());

-- Isi pesanan: (nomor pesanan, nomor buku, harga, jumlah)
--   buku 1 = Laut Bercerita, 5 = Mindset, 9 = Clean Code, 13 = Rich Dad Poor Dad,
--   15 = Zero to One, 17 = One Piece Vol. 1, 21 = Atomic Habits
INSERT INTO order_items (order_id, book_id, harga, jumlah) VALUES
  (1, 9, 450000, 1),
  (2, 1, 100000, 1), (2, 21, 108000, 1),
  (3, 17, 35000, 2),
  (4, 13, 99000, 1), (4, 5, 130000, 1),
  (5, 9, 450000, 1), (5, 17, 35000, 1),
  (6, 15, 115000, 1);

--pemweb
-- Pelanggan newsletter contoh
INSERT INTO newsletter_subscribers (email) VALUES
  ('budi@email.com'), ('sari@email.com');