const { Op } = require('sequelize');
const sequelize = require('../config/database');
const { Pelanggan, Pesanan, DetailPesanan, Produk } = require('../models');

const VALID_STATUS = ['Diterima', 'Produksi', 'Selesai', 'Diambil'];

const parsePositiveInt = (value) => {
  if (typeof value === 'boolean' || value === null || value === undefined || value === '') {
    return null;
  }
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
};

const isValidDateString = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const getTodayWIB = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());

// GET /api/pesanan?search=nama&status=Diterima&tanggal_mulai=2026-12-01&tanggal_selesai=2026-12-31
const getAllPesanan = async (req, res) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const { status, tanggal_mulai, tanggal_selesai } = req.query;

    const wherePesanan = {};

    if (status) {
      if (!VALID_STATUS.includes(status)) {
        return res.status(400).json({
          message: `Status tidak valid. Pilihan: ${VALID_STATUS.join(', ')}`,
        });
      }
      wherePesanan.status = status;
    }

    if (tanggal_mulai || tanggal_selesai) {
      wherePesanan.tanggal_target = {};
      if (tanggal_mulai) {
        if (!isValidDateString(tanggal_mulai)) {
          return res.status(400).json({ message: 'Format tanggal_mulai harus YYYY-MM-DD' });
        }
        wherePesanan.tanggal_target[Op.gte] = tanggal_mulai;
      }
      if (tanggal_selesai) {
        if (!isValidDateString(tanggal_selesai)) {
          return res.status(400).json({ message: 'Format tanggal_selesai harus YYYY-MM-DD' });
        }
        wherePesanan.tanggal_target[Op.lte] = tanggal_selesai;
      }
    }

    const pelangganInclude = {
      model: Pelanggan,
      as: 'pelanggan',
      attributes: ['id_pelanggan', 'nama', 'no_hp', 'alamat'],
      ...(search
        ? {
            where: { nama: { [Op.iLike]: `%${search}%` } },
            required: true,
          }
        : {}),
    };

    const data = await Pesanan.findAll({
      where: wherePesanan,
      include: [pelangganInclude],
      order: [
        ['tanggal_pesan', 'DESC'],
        ['id_pesanan', 'DESC'],
      ],
    });

    return res.status(200).json({
      message: 'Berhasil mengambil data pesanan',
      total: data.length,
      data,
    });
  } catch (error) {
    console.error('Error getAllPesanan:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
};

// GET /api/pesanan/:id
const getPesananById = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'ID pesanan tidak valid' });
    }

    const pesanan = await Pesanan.findByPk(id, {
      include: [
        {
          model: Pelanggan,
          as: 'pelanggan',
          attributes: ['id_pelanggan', 'nama', 'no_hp', 'alamat'],
        },
        {
          model: DetailPesanan,
          as: 'detail_pesanan',
          include: [
            {
              model: Produk,
              as: 'produk',
              attributes: ['id_produk', 'nama', 'harga', 'minimal_order', 'status'],
            },
          ],
        },
      ],
    });

    if (!pesanan) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan' });
    }

    return res.status(200).json({
      message: 'Berhasil mengambil detail pesanan',
      data: pesanan,
    });
  } catch (error) {
    console.error('Error getPesananById:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
};

module.exports = {
  getAllPesanan,
};
