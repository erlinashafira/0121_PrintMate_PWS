const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'PrintMate REST API',
    version: '1.0.0',
    description:
      'Dokumentasi API backend 0121_PrintMate_PWS (Express 5, Sequelize, PostgreSQL Supabase) dengan autentikasi JWT berbasis role Pengelola.',
  },
  servers: [
    {
      url: '/',
      description: 'Server aktif (otomatis mengikuti localhost / Vercel)',
    },
  ],
  tags: [
    { name: 'Auth', description: 'Registrasi, login, refresh token, dan logout' },
    { name: 'Kategori', description: 'Manajemen kategori produk (CRUDS)' },
    { name: 'Bahan Baku', description: 'Manajemen bahan baku produksi (CRUDS)' },
    { name: 'Produk', description: 'Manajemen produk merchandise (CRUDS)' },
    { name: 'Pelanggan', description: 'Manajemen data pelanggan (CRUDS)' },
    { name: 'Pesanan', description: 'Manajemen pesanan dengan transaksi atomik (CRUDS)' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Masukkan accessToken dari endpoint login (tanpa kata Bearer).',
      },
    },
    schemas: {
      RegisterRequest: {
        type: 'object',
        required: ['nama', 'email', 'password'],
        properties: {
          nama: { type: 'string', example: 'Pengelola PrintMate' },
          email: { type: 'string', format: 'email', example: 'pengelola@printmate.com' },
          password: { type: 'string', minLength: 8, example: 'Password123!' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'pengelola@printmate.com' },
          password: { type: 'string', example: 'Password123!' },
        },
      },
      RefreshRequest: {
        type: 'object',
        required: ['refreshToken'],
        properties: {
          refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
        },
      },
      KategoriRequest: {
        type: 'object',
        required: ['nama'],
        properties: {
          nama: { type: 'string', example: 'Stiker' },
        },
      },
      BahanBakuRequest: {
        type: 'object',
        required: ['nama', 'stok', 'satuan'],
        properties: {
          nama: { type: 'string', example: 'Vinyl Glossy' },
          stok: { type: 'integer', minimum: 0, example: 500 },
          satuan: { type: 'string', example: 'lembar' },
        },
      },
      ProdukRequest: {
        type: 'object',
        required: ['nama', 'harga', 'minimal_order', 'status', 'id_kategori', 'id_bahan_baku'],
        properties: {
          nama: { type: 'string', example: 'Stiker Vinyl Die-Cut A6' },
          harga: { type: 'number', example: 5000 },
          minimal_order: { type: 'integer', example: 10 },
          status: { type: 'string', enum: ['Tersedia', 'Tidak tersedia'], example: 'Tersedia' },
          id_kategori: { type: 'integer', example: 1 },
          id_bahan_baku: { type: 'integer', example: 1 },
        },
      },
      PelangganRequest: {
        type: 'object',
        required: ['nama', 'no_hp'],
        properties: {
          nama: { type: 'string', example: 'Raka Pratama' },
          no_hp: { type: 'string', example: '081234567890', description: '10-15 digit angka' },
          alamat: { type: 'string', nullable: true, example: 'Jl. Kaliurang Km 5, Sleman, Yogyakarta' },
        },
      },
      DetailPesananItem: {
        type: 'object',
        required: ['id_produk', 'jumlah'],
        properties: {
          id_produk: { type: 'integer', example: 1 },
          jumlah: { type: 'integer', minimum: 1, example: 15 },
          path_gambar_desain: { type: 'string', nullable: true, example: 'designs/stiker_raka_01.png' },
        },
      },
      PesananCreateRequest: {
        type: 'object',
        required: ['id_pelanggan', 'tanggal_target', 'detail_pesanan'],
        properties: {
          id_pelanggan: { type: 'integer', example: 1 },
          tanggal_target: { type: 'string', format: 'date', example: '2026-12-30' },
          catatan: { type: 'string', nullable: true, example: 'Potong rapi mengikuti garis desain' },
          detail_pesanan: {
            type: 'array',
            minItems: 1,
            items: { $ref: '#/components/schemas/DetailPesananItem' },
          },
        },
      },
      PesananUpdateRequest: {
        type: 'object',
        properties: {
          tanggal_target: { type: 'string', format: 'date', example: '2026-12-31' },
          status: {
            type: 'string',
            enum: ['Diterima', 'Produksi', 'Selesai', 'Diambil'],
            example: 'Produksi',
          },
          catatan: { type: 'string', nullable: true, example: 'Sedang proses laminasi glossy' },
        },
      },
    },
  },
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Registrasi akun Pengelola',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } },
        },
        responses: {
          201: { description: 'Registrasi berhasil' },
          400: { description: 'Validasi gagal' },
          409: { description: 'Email sudah digunakan' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login dan dapatkan accessToken & refreshToken',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
        },
        responses: {
          200: { description: 'Login berhasil' },
          400: { description: 'Input tidak valid' },
          401: { description: 'Email atau kata sandi salah' },
        },
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Perbarui accessToken menggunakan refreshToken',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RefreshRequest' } } },
        },
        responses: {
          200: { description: 'Access Token berhasil diperbarui' },
          401: { description: 'Refresh Token tidak disertakan' },
          403: { description: 'Refresh Token tidak valid atau kedaluwarsa' },
        },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout akun Pengelola',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Logout berhasil' },
          401: { description: 'Token tidak ditemukan atau tidak valid' },
        },
      },
    },
    '/api/kategori': {
      get: {
        tags: ['Kategori'],
        summary: 'Ambil semua kategori (opsional pencarian)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'search', in: 'query', schema: { type: 'string' }, description: 'Cari nama kategori' }],
        responses: { 200: { description: 'Berhasil mengambil data kategori' }, 401: { description: 'Unauthorized' } },
      },
      post: {
        tags: ['Kategori'],
        summary: 'Tambah kategori baru',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/KategoriRequest' } } },
        },
        responses: { 201: { description: 'Kategori berhasil ditambahkan' }, 400: { description: 'Validasi gagal' } },
      },
    },
    '/api/kategori/{id}': {
      get: {
        tags: ['Kategori'],
        summary: 'Ambil detail kategori berdasarkan ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Berhasil mengambil detail' }, 404: { description: 'Tidak ditemukan' } },
      },
      put: {
        tags: ['Kategori'],
        summary: 'Perbarui kategori',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/KategoriRequest' } } },
        },
        responses: { 200: { description: 'Berhasil diperbarui' }, 404: { description: 'Tidak ditemukan' } },
      },
      delete: {
        tags: ['Kategori'],
        summary: 'Hapus kategori',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Berhasil dihapus' },
          404: { description: 'Tidak ditemukan' },
          409: { description: 'Ditolak karena masih berelasi dengan produk' },
        },
      },
    },
    '/api/bahan-baku': {
      get: {
        tags: ['Bahan Baku'],
        summary: 'Ambil semua bahan baku (opsional pencarian)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'search', in: 'query', schema: { type: 'string' }, description: 'Cari nama bahan baku' }],
        responses: { 200: { description: 'Berhasil mengambil data bahan baku' }, 401: { description: 'Unauthorized' } },
      },
      post: {
        tags: ['Bahan Baku'],
        summary: 'Tambah bahan baku baru',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/BahanBakuRequest' } } },
        },
        responses: { 201: { description: 'Bahan baku berhasil ditambahkan' }, 400: { description: 'Validasi gagal' } },
      },
    },
    '/api/bahan-baku/{id}': {
      get: {
        tags: ['Bahan Baku'],
        summary: 'Ambil detail bahan baku berdasarkan ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Berhasil mengambil detail' }, 404: { description: 'Tidak ditemukan' } },
      },
      put: {
        tags: ['Bahan Baku'],
        summary: 'Perbarui bahan baku',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/BahanBakuRequest' } } },
        },
        responses: { 200: { description: 'Berhasil diperbarui' }, 404: { description: 'Tidak ditemukan' } },
      },
      delete: {
        tags: ['Bahan Baku'],
        summary: 'Hapus bahan baku',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Berhasil dihapus' },
          404: { description: 'Tidak ditemukan' },
          409: { description: 'Ditolak karena masih digunakan produk' },
        },
      },
    },
    '/api/produk': {
      get: {
        tags: ['Produk'],
        summary: 'Ambil semua produk (opsional pencarian)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'search', in: 'query', schema: { type: 'string' }, description: 'Cari nama produk' }],
        responses: { 200: { description: 'Berhasil mengambil data produk' }, 401: { description: 'Unauthorized' } },
      },
      post: {
        tags: ['Produk'],
        summary: 'Tambah produk baru',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ProdukRequest' } } },
        },
        responses: { 201: { description: 'Produk berhasil ditambahkan' }, 400: { description: 'Validasi gagal' } },
      },
    },
    '/api/produk/{id}': {
      get: {
        tags: ['Produk'],
        summary: 'Ambil detail produk berdasarkan ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Berhasil mengambil detail' }, 404: { description: 'Tidak ditemukan' } },
      },
      put: {
        tags: ['Produk'],
        summary: 'Perbarui produk',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ProdukRequest' } } },
        },
        responses: { 200: { description: 'Berhasil diperbarui' }, 404: { description: 'Tidak ditemukan' } },
      },
      delete: {
        tags: ['Produk'],
        summary: 'Hapus produk',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Berhasil dihapus' },
          404: { description: 'Tidak ditemukan' },
          409: { description: 'Ditolak karena masih terdapat pada pesanan' },
        },
      },
    },
    '/api/pelanggan': {
      get: {
        tags: ['Pelanggan'],
        summary: 'Ambil semua pelanggan (opsional search nama)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'search', in: 'query', schema: { type: 'string' }, description: 'Cari nama pelanggan (case-insensitive)' }],
        responses: { 200: { description: 'Berhasil mengambil data pelanggan' }, 401: { description: 'Unauthorized' } },
      },
      post: {
        tags: ['Pelanggan'],
        summary: 'Tambah pelanggan baru',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/PelangganRequest' } } },
        },
        responses: { 201: { description: 'Pelanggan berhasil ditambahkan' }, 400: { description: 'Validasi gagal' } },
      },
    },
    '/api/pelanggan/{id}': {
      get: {
        tags: ['Pelanggan'],
        summary: 'Ambil detail pelanggan berdasarkan ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Berhasil mengambil detail pelanggan' }, 400: { description: 'ID tidak valid' }, 404: { description: 'Pelanggan tidak ditemukan' } },
      },
      put: {
        tags: ['Pelanggan'],
        summary: 'Perbarui data pelanggan',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/PelangganRequest' } } },
        },
        responses: { 200: { description: 'Pelanggan berhasil diperbarui' }, 400: { description: 'Validasi gagal' }, 404: { description: 'Tidak ditemukan' } },
      },
      delete: {
        tags: ['Pelanggan'],
        summary: 'Hapus pelanggan (ditolak jika masih memiliki pesanan)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Pelanggan berhasil dihapus' },
          404: { description: 'Pelanggan tidak ditemukan' },
          409: { description: 'Ditolak karena masih memiliki pesanan' },
        },
      },
    },
    '/api/pesanan': {
      get: {
        tags: ['Pesanan'],
        summary: 'Ambil semua pesanan dengan search dan filter',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Cari nama pelanggan' },
          {
            name: 'status',
            in: 'query',
            schema: { type: 'string', enum: ['Diterima', 'Produksi', 'Selesai', 'Diambil'] },
          },
          { name: 'tanggal_mulai', in: 'query', schema: { type: 'string', format: 'date' }, example: '2026-12-27' },
          { name: 'tanggal_selesai', in: 'query', schema: { type: 'string', format: 'date' }, example: '2026-12-31' },
        ],
        responses: { 200: { description: 'Berhasil mengambil data pesanan' }, 400: { description: 'Filter tidak valid' } },
      },
      post: {
        tags: ['Pesanan'],
        summary: 'Buat pesanan baru (transaksi atomik)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/PesananCreateRequest' } } },
        },
        responses: {
          201: { description: 'Pesanan berhasil dibuat beserta detail_pesanan' },
          400: { description: 'Validasi gagal (tanggal lewat, produk tidak tersedia, atau kurang dari minimal_order)' },
          404: { description: 'Pelanggan atau produk tidak ditemukan' },
        },
      },
    },
    '/api/pesanan/{id}': {
      get: {
        tags: ['Pesanan'],
        summary: 'Ambil detail pesanan beserta pelanggan dan detail_pesanan',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Berhasil mengambil detail pesanan' }, 404: { description: 'Pesanan tidak ditemukan' } },
      },
      put: {
        tags: ['Pesanan'],
        summary: 'Perbarui status, tanggal target, atau catatan pesanan',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/PesananUpdateRequest' } } },
        },
        responses: { 200: { description: 'Pesanan berhasil diperbarui' }, 400: { description: 'Validasi gagal' }, 404: { description: 'Tidak ditemukan' } },
      },
      delete: {
        tags: ['Pesanan'],
        summary: 'Hapus pesanan beserta seluruh baris detail_pesanan',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Pesanan berhasil dihapus' }, 404: { description: 'Pesanan tidak ditemukan' } },
      },
    },
  },
};

module.exports = swaggerSpec;
