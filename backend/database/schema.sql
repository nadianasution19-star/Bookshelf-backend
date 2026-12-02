SET TIME ZONE 'Asia/Jakarta';

DROP TABLE IF EXISTS book_views, reviews, wishlists, order_items, orders,
                     users, books, categories, newsletter_subscribers CASCADE;

--basdat
CREATE TABLE categories (
  id               SERIAL PRIMARY KEY,
  nama_kategori    VARCHAR(100) NOT NULL,
  status_kategori  VARCHAR(20) DEFAULT 'aktif'
);

CREATE TABLE books (
  id            SERIAL PRIMARY KEY,
  judul         VARCHAR(200) NOT NULL,
  penulis       VARCHAR(150) NOT NULL,
  cover_img     VARCHAR(200),
  deskripsi     TEXT,
  harga         INTEGER NOT NULL,
  kategori_id   INTEGER REFERENCES categories(id),
  populer       VARCHAR(5) DEFAULT 'tidak',
  stok          INTEGER NOT NULL DEFAULT 0,
  tahun_terbit  INTEGER,
  tanggal_rilis DATE,
  created_at    TIMESTAMP DEFAULT now()
);

CREATE TABLE users (
  id_user         SERIAL PRIMARY KEY,
  nama_lengkap    VARCHAR(100) NOT NULL,
  email           VARCHAR(150) NOT NULL UNIQUE,
  password_hash   TEXT NOT NULL,
  no_hp           VARCHAR(20),
  user_privilege  VARCHAR(20) NOT NULL DEFAULT 'customer',
  status_akun     VARCHAR(20) NOT NULL DEFAULT 'aktif',
  created_at      TIMESTAMP DEFAULT now(),
  last_login      TIMESTAMP
);

-- Satu baris per pesanan
CREATE TABLE orders (
  id_order      SERIAL PRIMARY KEY,
  user_id       INTEGER REFERENCES users(id_user),
  nama_pembeli  VARCHAR(100) NOT NULL,
  telepon       VARCHAR(20),
  alamat        TEXT,
  metode        VARCHAR(50) NOT NULL,
  total_item    INTEGER NOT NULL DEFAULT 0,
  total_harga   INTEGER NOT NULL DEFAULT 0,
  status        VARCHAR(20) NOT NULL DEFAULT 'Diproses',
  tanggal       TIMESTAMP NOT NULL DEFAULT now()
);

-- Isi pesanan: satu baris per buku yang dibeli
CREATE TABLE order_items (
  id_item   SERIAL PRIMARY KEY,
  order_id  INTEGER NOT NULL REFERENCES orders(id_order),
  book_id   INTEGER NOT NULL REFERENCES books(id),
  harga     INTEGER NOT NULL,   -- harga saat dibeli
  jumlah    INTEGER NOT NULL
);

--pemweb
CREATE TABLE wishlists (
  id_wishlist  SERIAL PRIMARY KEY,
  user_id      INTEGER NOT NULL REFERENCES users(id_user),
  book_id      INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  added_at     TIMESTAMP DEFAULT now(),
  UNIQUE (user_id, book_id)
);

CREATE TABLE reviews (
  id_review   SERIAL PRIMARY KEY,
  book_id     INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  user_id     INTEGER NOT NULL REFERENCES users(id_user),
  rating      INTEGER NOT NULL,
  komentar    TEXT NOT NULL,
  created_at  TIMESTAMP DEFAULT now()
);

CREATE TABLE book_views (
  id_view    SERIAL PRIMARY KEY,
  user_id    INTEGER REFERENCES users(id_user),
  book_id    INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  viewed_at  TIMESTAMP DEFAULT now()
);

CREATE TABLE newsletter_subscribers (
  id             SERIAL PRIMARY KEY,
  email          VARCHAR(150) NOT NULL UNIQUE,
  subscribed_at  TIMESTAMP DEFAULT now()
);