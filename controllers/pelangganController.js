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

// PUT /api/pelanggan/:id
const updatePelanggan = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'ID pelanggan tidak valid' });
    }

    const pelanggan = await Pelanggan.findByPk(id);
    if (!pelanggan) {
      return res.status(404).json({ message: 'Pelanggan tidak ditemukan' });
    }

    const { nama, no_hp, alamat } = req.body || {};
    const updateData = {};

    if (nama !== undefined) {
      if (typeof nama !== 'string' || nama.trim() === '') {
        return res.status(400).json({ message: 'Nama pelanggan tidak boleh kosong' });
      }
      if (nama.trim().length > 100) {
        return res.status(400).json({ message: 'Nama pelanggan maksimal 100 karakter' });
      }
      updateData.nama = nama.trim();
    }

    if (no_hp !== undefined) {
      if (typeof no_hp !== 'string' || !NO_HP_REGEX.test(no_hp.trim())) {
        return res.status(400).json({
          message: 'Nomor HP harus berupa 10 sampai 15 digit angka',
        });
      }
      updateData.no_hp = no_hp.trim();
    }

    if (alamat !== undefined) {
      if (alamat !== null && typeof alamat !== 'string') {
        return res.status(400).json({ message: 'Alamat harus berupa teks' });
      }
      updateData.alamat = alamat === null ? null : alamat.trim() || null;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: 'Tidak ada data yang diperbarui' });
    }

    await pelanggan.update(updateData);

    return res.status(200).json({
      message: 'Pelanggan berhasil diperbarui',
      data: pelanggan,
    });
  } catch (error) {
    console.error('Error updatePelanggan:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
};

// DELETE /api/pelanggan/:id
const deletePelanggan = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'ID pelanggan tidak valid' });
    }

    const pelanggan = await Pelanggan.findByPk(id);
    if (!pelanggan) {
      return res.status(404).json({ message: 'Pelanggan tidak ditemukan' });
    }

    const jumlahPesanan = await Pesanan.count({ where: { id_pelanggan: id } });
    if (jumlahPesanan > 0) {
      return res.status(409).json({
        message: 'Pelanggan tidak dapat dihapus karena masih memiliki pesanan',
      });
    }

    await pelanggan.destroy();

    return res.status(200).json({
      message: 'Pelanggan berhasil dihapus',
    });
  } catch (error) {
    console.error('Error deletePelanggan:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
};

module.exports = {
  getAllPelanggan,
  getPelangganById,
  createPelanggan,
  updatePelanggan,
  deletePelanggan,
};
