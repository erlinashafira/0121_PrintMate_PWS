const { Op } = require('sequelize');
const { Pelanggan, Pesanan } = require('../models');

const NO_HP_REGEX = /^\d{10,15}$/;

const parsePositiveInt = (value) => {
  if (typeof value === 'boolean' || value === null || value === undefined || value === '') {
    return null;
  }
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
};

// GET /api/pelanggan?search=nama
const getAllPelanggan = async (req, res) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const whereClause = search
      ? { nama: { [Op.iLike]: `%${search}%` } }
      : {};

    const data = await Pelanggan.findAll({
      where: whereClause,
      order: [['id_pelanggan', 'ASC']],
    });

    return res.status(200).json({
      message: 'Berhasil mengambil data pelanggan',
      total: data.length,
      data,
    });
  } catch (error) {
    console.error('Error getAllPelanggan:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
};

module.exports = {
  getAllPelanggan,
};

// GET /api/pelanggan/:id
const getPelangganById = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'ID pelanggan tidak valid' });
    }

    const pelanggan = await Pelanggan.findByPk(id);
    if (!pelanggan) {
      return res.status(404).json({ message: 'Pelanggan tidak ditemukan' });
    }

    return res.status(200).json({
      message: 'Berhasil mengambil detail pelanggan',
      data: pelanggan,
    });
  } catch (error) {
    console.error('Error getPelangganById:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
};

