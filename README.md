# 0121_PrintMate_PWS
Project REST API Express 5 dan Sequelize dengan PostgreSQL (Supabase), 7 model relasi PrintMate (`User`, `Kategori`, `BahanBaku`, `Pelanggan`, `Produk`, `Pesanan`, `DetailPesanan`), autentikasi JWT berbasis role `Pengelola`, serta dokumentasi Swagger UI.

- **API Vercel:** `https://0121-print-mate-pws.vercel.app`
- **Swagger UI:** `https://0121-print-mate-pws.vercel.app/api-docs`

## Menjalankan di lokal
1. Buka folder proyek `0121_PrintMate_PWS` (`PWS`) di VS Code.
2. Jalankan `npm install`.
3. Buat file `.env` di root proyek, lalu isi konfigurasi PostgreSQL Supabase (gunakan **Session pooler**, port `5432`) dan secret JWT sendiri: `PORT`, `DATABASE_URL`, `DB_SSL=true`, `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`. Pastikan ketujuh tabel sudah dibuat di database.
4. Jalankan `npm run dev`.
5. Buka `http://localhost:3000/api-docs`.

## Pengujian melalui Swagger UI
1. Buka endpoint register, klik **Try it out**, isi nama, email, dan password, kemudian **Execute**.
2. Buka endpoint login, isi email/password yang sama, lalu salin nilai access token dari response.
3. Klik **Authorize**, masukkan token saja (tanpa tanda kutip dan tanpa awalan `Bearer `), klik **Authorize**, lalu **Close**.
4. Tambahkan kategori melalui `POST /api/kategori` (`nama` wajib, `deskripsi` opsional) dan bahan baku melalui `POST /api/bahan-baku`, catat ID hasilnya.
5. Tambahkan produk melalui `POST /api/produk`. Isi `id_kategori` dan `id_bahan_baku` dengan ID yang sudah terdaftar. Contoh:
```json
{
  "id_kategori": 1,
  "id_bahan_baku": 1,
  "nama": "Stiker Vinyl A3",
  "deskripsi": "Stiker anti air finishing glossy",
  "harga": 15000,
  "minimal_order": 5,
  "status": "Tersedia"
}
```
6. Tambahkan pelanggan (`POST /api/pelanggan`) dan buat pesanan (`POST /api/pesanan`) dengan `path_gambar_desain` berupa string (contoh: `"desain/stiker_test.png"`). Ganti ID sesuai data database.
7. Uji `GET` (termasuk filter/search yang tersedia), `PUT`, dan `DELETE` sesuai kebutuhan. Untuk menghapus bahan baku yang masih dipakai produk atau produk yang sudah tercatat pada `detail_pesanan`, lepaskan relasinya terlebih dahulu.

## Deployment Vercel
Project di-deploy ke Vercel dari repository GitHub `0121_PrintMate_PWS`. Pastikan `DATABASE_URL` (wajib memakai URL **Session pooler** Supabase agar tidak terkena `ENOTFOUND` IPv6 di serverless), `DB_SSL`, `ACCESS_TOKEN_SECRET`, dan `REFRESH_TOKEN_SECRET` sudah diisi pada **Settings → Environment Variables** Vercel (`PORT` tidak perlu dimasukkan). Express app diekspor melalui `module.exports = app` di `index.js`, dan `config/database.js` menyertakan `dialectModule: pg` agar driver PostgreSQL ikut ter-bundle saat runtime di Vercel. Akses API di `https://<DOMAIN-VERCEL-KAMU>.vercel.app` dan dokumentasi di `/api-docs`.

## Requirement
- `config/database.js`: koneksi PostgreSQL Supabase menggunakan Sequelize dengan SSL aktif dan `dialectModule: require('pg')`.
- `models/`: 7 model Sequelize (`User`, `Kategori`, `BahanBaku`, `Pelanggan`, `Produk`, `Pesanan`, `DetailPesanan`) serta relasinya di `models/index.js`.
- `middlewares/authMiddleware.js`: verifikasi JWT (`verifyToken`) dan otorisasi role (`requireRole('Pengelola')`).
- `controllers/authController.js` & `routes/authRoutes.js`: register, login, refresh token, dan logout dengan payload role.
- `controllers/` & `routes/`: modul `kategori` (`/api/kategori`), `bahan-baku` (`/api/bahan-baku`, `?search=`), `produk` (`/api/produk`, `?search=&id_kategori=&status=`), `pelanggan` (`/api/pelanggan`), dan `pesanan` (`/api/pesanan` beserta `detail_pesanan`), seluruhnya diproteksi `verifyToken` dan `requireRole('Pengelola')`.
- `docs/swagger.js`: menyajikan dokumentasi OpenAPI 3.0 dan Swagger UI pada `/api-docs` dengan skema Bearer Token.
- `index.js`: entry point Express 5, route dasar `GET /` (status API), serta ekspor `app` untuk Vercel.
- Penyesuaian dari SRS: database menggunakan PostgreSQL (Supabase) mengikuti ketentuan PWS, kolom `path_gambar_desain` disimpan sebagai string `VARCHAR(255)` (upload file backend bersifat opsional di PWS), serta ditambahkan otorisasi role `Pengelola`.

## Batas pengujian
Endpoint root `GET /` sudah diverifikasi aktif di Vercel dan ketujuh tabel schema `public` (`bahan_baku`, `detail_pesanan`, `kategori`, `pelanggan`, `pesanan`, `produk`, `users`) sudah terbentuk di Supabase dengan data uji awal pada tabel `kategori`. Pengujian end-to-end seluruh endpoint CRUD, refresh token, logout, dan `POST /api/pesanan` secara menyeluruh belum semuanya dijalankan ulang satu per satu pada deployment online. Folder `node_modules/` dan file `.env` asli sengaja dikecualikan melalui `.gitignore`. Jangan mengunggah credential ke GitHub.
