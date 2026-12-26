const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { sequelize } = require('./models');
const authRoutes = require('./routes/authRoutes');
const kategoriRoutes = require('./routes/kategoriRoutes');
const bahanBakuRoutes = require('./routes/bahanBakuRoutes');
const produkRoutes = require('./routes/produkRoutes');
const pelangganRoutes = require('./routes/pelangganRoutes');
const pesananRoutes = require('./routes/pesananRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ success: true, message: 'PrintMate API berjalan.' });
});

app.use('/api/auth', authRoutes);
app.use('/api/kategori', kategoriRoutes);
app.use('/api/bahan-baku', bahanBakuRoutes);
app.use('/api/produk', produkRoutes);
app.use('/api/pelanggan', pelangganRoutes);
app.use('/api/pesanan', pesananRoutes);

// Handler 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan.',
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: statusCode === 400 ? 'Format request JSON tidak valid.' : 'Terjadi kesalahan pada server.',
  });
});

if (require.main === module) {
  sequelize
    .sync({ alter: false })
    .then(() => {
      console.log('Database PostgreSQL terhubung & tabel tersinkronisasi.');
      app.listen(PORT, () => {
        console.log(`Server berjalan di http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Gagal terhubung ke database:', err);
      process.exit(1);
    });
}

module.exports = app;
