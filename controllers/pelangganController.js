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

// POST /api/pelanggan
const createPelanggan = async (req, res) => {
  try {
    const { nama, no_hp, alamat } = req.body || {};

    if (typeof nama !== 'string' || nama.trim() === '') {
      return res.status(400).json({ message: 'Nama pelanggan wajib diisi' });
    }
    if (nama.trim().length > 100) {
      return res.status(400).json({ message: 'Nama pelanggan maksimal 100 karakter' });
    }

    if (typeof no_hp !== 'string' || !NO_HP_REGEX.test(no_hp.trim())) {
      return res.status(400).json({
        message: 'Nomor HP wajib diisi dan harus berupa 10 sampai 15 digit angka',
      });
    }

    let alamatBersih = null;
    if (alamat !== undefined && alamat !== null) {
      if (typeof alamat !== 'string') {
        return res.status(400).json({ message: 'Alamat harus berupa teks' });
      }
      alamatBersih = alamat.trim() || null;
    }

    const pelangganBaru = await Pelanggan.create({
      nama: nama.trim(),
      no_hp: no_hp.trim(),
      alamat: alamatBersih,
    });

    return res.status(201).json({
      message: 'Pelanggan berhasil ditambahkan',
      data: pelangganBaru,
    });
  } catch (error) {
    console.error('Error createPelanggan:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
};

