# Bookshelf (React)

Versi React dari proyek Bookshelf. Tampilan dan fitur sama dengan versi HTML/JS biasa.
Stack: **Vite + React 19 + React Router + Tailwind CSS v4**.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil build di folder dist/
```

Akun contoh (data simulasi): `hirono@gmail.com / hirono123` (customer), `admin@gmail.com / admin123` (admin).

## Struktur

```
public/img/            gambar cover buku
src/
  data/seed.js         data awal kategori & buku (nanti diganti data dari database)
  services/            <-- SEMUA akses data ada di sini (sekarang localStorage)
  context/             state global: Auth, Books, Cart, Wishlist, Toast, BookModal
  components/          Navbar, Footer, BookCard, BookCover, BookModal, ReviewSection, ...
  pages/               Home, Katalog, Keranjang, Login, Admin
  utils/format.js      format rupiah, tanggal, status stok
```

| Versi lama            | Versi React                         |
| --------------------- | ----------------------------------- |
| index.html            | `/`            `pages/Home.jsx`      |
| katalog.html          | `/katalog`     `pages/Katalog.jsx`   |
| keranjang.html        | `/keranjang`   `pages/Keranjang.jsx` (tab riwayat: `?tab=riwayat`) |
| login.html            | `/login`       `pages/Login.jsx`     |
| admin.html            | `/admin`       `pages/Admin.jsx` (khusus admin) |

## Untuk tim backend: cara menyambungkan

Komponen React **tidak** menyentuh localStorage secara langsung. Semua data lewat fungsi
`async` di `src/services/`. Cukup ganti isi fungsinya dengan `fetch()`; komponen tidak perlu diubah.
Di `vite.config.js` ada contoh proxy `/api` (tinggal di-uncomment).

| Service function                          | Endpoint yang disarankan                    |
| ----------------------------------------- | ------------------------------------------- |
| `bookService.getCategories()`             | `GET /api/categories`                       |
| `bookService.getBooks()`                  | `GET /api/books`                            |
| `bookService.createBook(payload)`         | `POST /api/books` (admin)                   |
| `bookService.updateBook(id, payload)`     | `PUT /api/books/:id` (admin)                |
| `bookService.deleteBook(id)`              | `DELETE /api/books/:id` (admin)             |
| `bookService.recordView(bookId, userId)`  | `POST /api/books/:id/views`                 |
| `authService.register(...)`               | `POST /api/auth/register`                   |
| `authService.login(email, password)`      | `POST /api/auth/login` (mengembalikan token/cookie) |
| `authService.getSesi()` / `logout()`      | `GET /api/auth/me` / `POST /api/auth/logout` |
| `wishlistService.getWishlist(userId)`     | `GET /api/wishlist`                         |
| `wishlistService.toggleWishlist(...)`     | `POST /api/wishlist/:bookId` (toggle)       |
| `reviewService.getReviews(bookId)`        | `GET /api/books/:id/reviews`                |
| `reviewService.addReview(...)`            | `POST /api/books/:id/reviews`               |
| `orderService.getOrders()`                | `GET /api/orders`                           |
| `orderService.createOrder(...)`           | `POST /api/orders`                          |

Catatan:

- `authService.getSesi()` saat ini **sinkron** (dipanggil sekali saat aplikasi dimuat). Kalau sesi
  diambil dari `GET /api/auth/me`, ubah `AuthProvider` (`src/context/AuthContext.jsx`) agar memuat user lewat `useEffect`.
- `resetStok()` dan `clearOrders()` hanya untuk simulasi (tombol di tab Riwayat); tidak perlu dibuat di backend.
- Keranjang disimpan di browser (`cartService.js`), hanya dikirim saat checkout.

### Hal yang wajib ditangani di backend (jangan hanya di frontend)

- **Password**: hash simulasi di `authService.js` tidak aman. Gunakan bcrypt/argon2.
- **Role admin**: `AdminRoute` hanya untuk UX. Endpoint admin harus memeriksa role dari token di server.
- **Checkout**: hitung total dari harga di database (jangan percaya harga dari client), cek dan kurangi stok dalam satu transaksi.
- **Aturan maks. 8 buku populer** (`batasiPopuler` di `bookService.js`) sebaiknya dipindah ke server.
- **Field buku**: `status_stok` sekarang dihitung dari `stok` (habis = 0, stok terbatas ≤ 5), jadi tidak perlu disimpan terpisah.

## Perubahan dibanding versi lama

- Stok kini satu sumber (`stok` pada buku). Versi lama punya dua (`booksData` dan `stokBuku`) yang bisa tidak sinkron.
- Link kategori di beranda dibuat dari data kategori. Di versi lama label dan nilai `?kategori=` tidak cocok
  (mis. tulisan "Pendidikan" mengarah ke `?kategori=Fiksi`).
- Edit buku di admin tidak lagi menimpa `tahun_terbit` dan `created_at`.
- Modal detail buku otomatis tertutup saat pindah halaman.
- Gambar `naruto-vol-1 copy.jpg` (duplikat yang tidak dipakai) tidak ikut disalin.
