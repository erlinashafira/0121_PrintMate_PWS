const sequelize = require('../config/database');
const User = require('./User');
const Kategori = require('./Kategori');
const BahanBaku = require('./BahanBaku');
const Pelanggan = require('./Pelanggan');
const Produk = require('./Produk');
const Pesanan = require('./Pesanan');
const DetailPesanan = require('./DetailPesanan');

Kategori.hasMany(Produk, {
  foreignKey: 'id_kategori',
  as: 'produk',
  onDelete: 'RESTRICT',
});
Produk.belongsTo(Kategori, { foreignKey: 'id_kategori', as: 'kategori' });

BahanBaku.hasMany(Produk, {
  foreignKey: 'id_bahan_baku',
  as: 'produk',
  onDelete: 'RESTRICT',
});
Produk.belongsTo(BahanBaku, { foreignKey: 'id_bahan_baku', as: 'bahan_baku' });

Pelanggan.hasMany(Pesanan, {
  foreignKey: 'id_pelanggan',
  as: 'pesanan',
  onDelete: 'RESTRICT',
});
Pesanan.belongsTo(Pelanggan, { foreignKey: 'id_pelanggan', as: 'pelanggan' });

Pesanan.hasMany(DetailPesanan, {
  foreignKey: 'id_pesanan',
  as: 'detail_pesanan',
  onDelete: 'CASCADE',
});
DetailPesanan.belongsTo(Pesanan, { foreignKey: 'id_pesanan', as: 'pesanan' });

Produk.hasMany(DetailPesanan, {
  foreignKey: 'id_produk',
  as: 'detail_pesanan',
  onDelete: 'RESTRICT',
});
DetailPesanan.belongsTo(Produk, { foreignKey: 'id_produk', as: 'produk' });

module.exports = {
  sequelize,
  User,
  Kategori,
  BahanBaku,
  Pelanggan,
  Produk,
  Pesanan,
  DetailPesanan,
};
