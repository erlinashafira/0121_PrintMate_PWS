# 0121_PrintMate_PWS
Project Express dan Sequelize dengan PostgreSQL (Supabase), 7 model relasi PrintMate, serta autentikasi JWT berbasis role `Pengelola`.

## Menjalankan di lokal
1. Buka folder `PWS` di VS Code.
2. Jalankan `npm install`.
3. Buat file `.env` di root proyek, lalu isi konfigurasi PostgreSQL (Supabase Session pooler) dan JWT sendiri: `PORT`, `DATABASE_URL`, `DB_SSL=true`, `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`.
4. Jalankan `npm run dev`.

## Pengujian API
1. Lakukan register melalui endpoint register, lalu login dengan akun yang sama dan salin nilai access token dari response.
2. Pasang token tersebut pada header `Authorization: Bearer <token>`.
3. Tambahkan kategori melalui `POST /api/kategori` dan bahan baku melalui `POST /api/bahan-baku`, catat ID hasilnya.
4. Tambahkan produk melalui `POST /api/produk`. Isi `id_kategori` dan `id_bahan_baku` dengan ID yang sudah terdaftar. Contoh:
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
5. Uji `GET`, `PUT`, dan `DELETE` sesuai kebutuhan. Untuk menghapus bahan baku yang masih dipakai produk atau produk yang sudah tercatat pada detail pesanan, hapus relasinya terlebih dahulu.

## Deployment Vercel
Express app diekspor melalui `module.exports = app` di `index.js`. Saat nanti di-deploy ke Vercel, pastikan konfigurasi `DATABASE_URL`, `DB_SSL`, `ACCESS_TOKEN_SECRET`, dan `REFRESH_TOKEN_SECRET` sudah diatur pada environment variables project Vercel.

## Struktur & progres saat ini
* `config/database.js`: koneksi PostgreSQL Supabase.
* `models/`: 7 model Sequelize (`User`, `Kategori`, `BahanBaku`, `Pelanggan`, `Produk`, `Pesanan`, `DetailPesanan`) serta relasinya di `models/index.js`.
* `middlewares/authMiddleware.js`: verifikasi JWT (`verifyToken`) dan cek role (`requireRole('Pengelola')`).
* `controllers/authController.js` & `routes/authRoutes.js`: autentikasi register, login, refresh token, dan logout dengan payload role.
* `controllers/` & `routes/` modul `kategori` (`/api/kategori`), `bahan-baku` (`/api/bahan-baku`, mendukung `?search=`), dan `produk` (`/api/produk`, mendukung `?search=&id_kategori=&status=`), seluruhnya diproteksi `verifyToken` dan `requireRole('Pengelola')`.
* `index.js`: entry point Express 5 dan ekspor `app` untuk Vercel.
* Progres Minggu 1 mencakup setup dan modul di atas; tahap selanjutnya meliputi modul `Pelanggan`, `Pesanan`, `DetailPesanan`, Swagger (`/api-docs`), dan deployment Vercel.

## Batas pengujian
File `.env` belum dibuat sehingga koneksi Supabase, pengujian endpoint, dokumentasi Swagger, dan deployment Vercel belum dijalankan pada tahap ini. Folder `node_modules/` dan file `.env` asli sengaja dikecualikan melalui `.gitignore`. Jangan mengunggah credential ke GitHub.
