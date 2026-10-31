# toko-buku-fe

Frontend React untuk aplikasi toko buku online `toko-buku`. Repo ini hanya berisi sisi frontend;
seluruh data (buku, kategori, penulis, pesanan, QRIS) datang dari backend `toko-buku` (NestJS) yang
harus berjalan terpisah — secara default di `http://localhost:3000`.

## Status proyek (baca ini dulu)

- Ini **proyek portofolio / belajar, bukan aplikasi produksi.**
- **Tidak ada test otomatis** di repo ini: `package.json` hanya punya script `dev`, `build`, `lint`,
  dan `preview` — tidak ada `test`.
- **Tidak ada konfigurasi deployment** (tanpa Dockerfile, CI/CD, atau config hosting) dan tidak ada
  pembayaran live. QR yang ditampilkan di halaman detail pesanan adalah payload QRIS yang dikirim
  backend (dipakai untuk latihan alur pembayaran), bukan integrasi pembayaran sungguhan.
- Frontend ini tidak bisa dipakai berdiri sendiri: tanpa backend di `localhost:3000` halaman akan
  menampilkan pesan error "Gagal memuat ...".

## Stack

| Bagian | Paket | Versi di `package.json` |
| --- | --- | --- |
| UI | `react`, `react-dom` | `^19.2.8` |
| Routing | `react-router-dom` | `^7.18.3` |
| HTTP client | `axios` | `^1.20.0` |
| QR code | `qrcode.react` | `^4.2.0` |
| Realtime | `socket.io-client` | `^4.8.3` |
| Pembaca EPUB | `react-reader` | `^2.0.15` |
| Build tool | `vite` + `@vitejs/plugin-react` | `^8.2.2` / `^6.1.0` |
| Lint | `eslint` (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`) | `^10.9.0` |

Styling memakai **Pico CSS lewat CDN**, dimuat di `index.html`:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@picocss/pico@2/css/pico.min.css">
```

Pico CSS **tidak** ada di `package.json` — jadi tampilan butuh koneksi internet saat pertama kali
halaman dibuka. Sisanya CSS lokal kecil: `src/pages/Home.css`, `src/components/nav.css`,
`src/components/Pagination.css`.

## Prasyarat

- Node.js (dites dengan Node v22.22.3 / npm 10.9.8).
- Backend `toko-buku` berjalan dan bisa diakses (default `http://localhost:3000`).

## Konfigurasi

Base URL backend dibaca dari environment variable `VITE_API_URL` di
`src/api/axios.js`. Kalau variabel tidak diisi, aplikasi memakai fallback `http://localhost:3000`
sehingga development lokal tetap jalan tanpa file `.env`.

Cara mengubahnya:

1. Salin file contoh:

   ```bash
   cp .env.example .env
   ```

2. Edit `.env` sesuai alamat backend:

   ```
   VITE_API_URL=http://localhost:3000
   ```

3. Jalankan (atau biarkan) `npm run dev`. Vite memuat variabel ini saat server start. Saat diuji di
   mesin ini, Vite 8 otomatis me-restart dev server ketika `.env` dibuat/diubah
   (`[vite] .env changed, restarting server...`); kalau versi Vite Anda tidak melakukan itu,
   restart `npm run dev` secara manual.

Catatan:

- Hanya variabel berawalan `VITE_` yang diekspos ke browser (aturan Vite, bukan pilihan proyek ini).
- `.env` sudah masuk `.gitignore`; jangan commit kredensial ke repo.
- `VITE_API_URL` juga dipakai untuk koneksi `socket.io-client` di halaman detail pesanan
  (`src/pages/OrderDetail.jsx` memakai `baseURL` yang di-export dari `src/api/axios.js`).

## Menjalankan

```bash
npm install        # pasang dependency
npm run dev        # dev server Vite, default http://localhost:5173
npm run build      # build produksi ke dist/
npm run preview    # serve hasil build
npm run lint       # eslint
```

## Struktur folder

```
src/
  main.jsx                     entry point React
  App.jsx                      definisi semua route + guard PrivateRoute & AdminRoute
  api/axios.js                 instance axios, base URL, interceptor token & refresh token
  components/
    Layout.jsx                 navbar (menu berubah sesuai token/role) + wrapper <main>
    nav.css
    Pagination.jsx             tombol Sebelumnya/Selanjutnya + info "Halaman x dari y"
    Pagination.css
  pages/
    Home.jsx / Home.css        daftar buku + pencarian, sort, filter harga, paginasi
    BookDetail.jsx             detail buku, tombol Beli/Baca, tombol wishlist
    BookReader.jsx             pembaca EPUB (react-reader)
    Collection.jsx             koleksi buku yang sudah dibeli
    WishList.jsx               daftar wishlist
    OrderList.jsx              riwayat pesanan
    OrderDetail.jsx            detail pesanan, QR QRIS, realtime socket, unduh QR (PNG)
    Login.jsx, Register.jsx, VerifyRegister.jsx, ForgetPassword.jsx, ResetPassword.jsx
    AdminCategory.jsx          CRUD kategori (admin)
    AdminAuthor.jsx            CRUD penulis (admin)
    AdminBooks.jsx             CRUD buku + upload cover/file (admin)
```

## Halaman & rute

Semua rute didefinisikan di `src/App.jsx`:

| Rute | Halaman | Akses |
| --- | --- | --- |
| `/` | Home (daftar buku, paginasi 10 per halaman, filter judul/harga/sort) | publik |
| `/books/:id` | BookDetail (info buku, status `is-bought`, tombol wishlist, Beli/Baca) | publik |
| `/books/:id/read` | BookReader (`react-reader`) | perlu token |
| `/orders` | OrderList (riwayat pesanan) | perlu token |
| `/orders/:id` | OrderDetail (QR QRIS, status pembayaran via socket, unduh QR PNG) | perlu token |
| `/collections` | Collection (dari endpoint `orders/bought-book`) | perlu token |
| `/wishlists` | WishList | perlu token |
| `/categories` | Admin kategori | perlu token + role `admin` |
| `/authors` | Admin penulis | perlu token + role `admin` |
| `/books` | Admin buku | perlu token + role `admin` |
| `/login`, `/register`, `/register/verify`, `/forget-password`, `/reset-password` | halaman autentikasi | publik |

### Proteksi rute

Tidak ada library auth: proteksi dilakukan dengan dua komponen kecil di `src/App.jsx`.

- `PrivateRoute` — mengizinkan halaman hanya kalau `localStorage.token` ada; kalau tidak, redirect ke `/login`.
- `AdminRoute` — butuh `localStorage.token` **dan** `localStorage.role === 'admin'`; kalau tidak, redirect ke `/login`.

Token disimpan di `localStorage` (`token`, `refreshToken`, `role`, `userId`). Setiap request melewati
interceptor di `src/api/axios.js` yang menambahkan header `Authorization: Bearer <token>`; kalau
backend membalas `401`, interceptor mencoba `auth/refresh` sekali, dan kalau gagal akan
membersihkan `localStorage` lalu melempar user ke `/login`.

> Catatan keamanan: menyimpan token di `localStorage` rentan terhadap XSS. Pola ini dipilih karena
> proyek ini untuk belajar alur SPA + JWT, bukan karena dianggap aman untuk produksi.

### Unduh QR pembayaran sebagai PNG

Di `/orders/:id`, QR QRIS dirender `qrcode.react` (`QRCodeSVG`). Tombol **Unduh QR (PNG)**
mengambil elemen `<svg>` milik QR, menggambarnya ke `<canvas>` (800×800 px, latar putih), lalu
mengunduhnya lewat `canvas.toBlob()` dengan nama file `order-<id>.png`. Implementasinya ada di
komponen `QrCode` pada `src/pages/OrderDetail.jsx`.

## Endpoint backend yang dipanggil

Diambil langsung dari kode (semua relatif terhadap `VITE_API_URL`):

| Endpoint | Metode | Dipakai di |
| --- | --- | --- |
| `books` | GET | Home, AdminBooks |
| `books/:id` | GET | BookDetail, BookReader |
| `books/:id/is-bought` | GET | BookDetail |
| `books/:id/file-url` | GET | BookReader |
| `books/:id/edit` | GET | AdminBooks |
| `books`, `books/:id` | POST, PUT, DELETE | AdminBooks |
| `file/upload` | POST | AdminBooks (upload cover/file) |
| `categories`, `categories/:id` | GET, POST, PUT, DELETE | AdminCategory, AdminBooks |
| `authors`, `authors/get-all`, `authors/:id` | GET, POST, PUT, DELETE | AdminAuthor, AdminBooks |
| `wishlists`, `wishlists/:id` | GET, POST, DELETE | WishList, BookDetail |
| `wishlists/is-wishlist/:id` | GET | BookDetail |
| `orders` | GET, POST | OrderList, BookDetail |
| `orders/:id`, `orders/:id/status` | GET | OrderDetail |
| `orders/bought-book` | GET | Collection |
| `auth/login`, `auth/register`, `auth/register/verify`, `auth/forget-password`, `auth/reset-password`, `auth/refresh` | POST | halaman auth, interceptor axios |

Realtime: `OrderDetail` membuka koneksi `socket.io` ke `VITE_API_URL`, mengirim `user_id` di
`extraHeaders`, dan mendengarkan event `order.detail` untuk memperbarui status pembayaran.

## Status verifikasi

Yang sudah dijalankan terakhir kali di repo ini:

- `npm install` — berhasil (memunculkan peringatan `npm audit`: 14 vulnerabilities, 8 moderate / 6 high
  dari dependency; belum ditindaklanjuti).
- `npm run build` — berhasil (`vite build`, 216 modul, output ke `dist/`; ada peringatan chunk > 500 kB).
- `npm run dev` — berhasil, halaman bisa dibuka di browser.
- `npm run lint` — **gagal** dengan 7 error `react-hooks/set-state-in-effect`
  (pola `fetchData()` dipanggil di dalam `useEffect` pada halaman daftar). Ini kondisi yang sudah ada
  sejak sebelum perbaikan README dan belum diperbaiki.

## Yang belum ada di repo ini

- Test otomatis (unit/integration/e2e) — tidak ada.
- TypeScript / PropTypes — semua file `.jsx` tanpa type checking.
- Konfigurasi deployment, proxy dev server, atau `.env` produksi.
- Penanganan error terpusat; pesan error ditampilkan per halaman.
