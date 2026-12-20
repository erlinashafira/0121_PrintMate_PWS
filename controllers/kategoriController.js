const { Op } = require('sequelize');
const { Kategori, Produk } = require('../models');

const KATEGORI_NAMA_REGEX = /^[a-zA-Z0-9\s\-\/()+]+$/;
const HAS_LETTER_REGEX = /[a-zA-Z]/;
const cleanSpaces = (str) => (typeof str === 'string' ? str.trim().replace(/\s+/g, ' ') : '');
const parsePositiveId = (value) => {
  if (!/^\d+$/.test(String(value))) return null;
  const num = Number(value);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
};

// GET /api/kategori?search=
exports.getAllKategori = async (req, res) => {
  try {
    const search = cleanSpaces(req.query.search);
    const whereClause = search ? { nama: { [Op.iLike]: `%${search}%` } } : {};

    const data = await Kategori.findAll({
      where: whereClause,
      order: [['id_kategori', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      message: 'Daftar kategori berhasil diambil',
      data,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil data kategori',
    });
  }
};

// GET /api/kategori/:id
exports.getKategoriById = async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID kategori tidak valid' });
    }

    const data = await Kategori.findByPk(id);
    if (!data) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan' });
    }
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil detail kategori',
    });
  }
};

// POST /api/kategori
exports.createKategori = async (req, res) => {
  try {
    const body = req.body || {};
    const nama = cleanSpaces(body.nama);
    const deskripsi = cleanSpaces(body.deskripsi);

    if (!nama) {
      return res.status(400).json({ success: false, message: 'Nama kategori wajib diisi' });
    }
    if (nama.length < 2 || nama.length > 100 || !KATEGORI_NAMA_REGEX.test(nama) || !HAS_LETTER_REGEX.test(nama)) {
      return res.status(400).json({
        success: false,
        message: 'Nama kategori minimal 2 huruf, maksimal 100 karakter, dan tidak boleh mengandung simbol khusus',
      });
    }

    const duplicate = await Kategori.findOne({
      where: { nama: { [Op.iLike]: nama } },
    });
    if (duplicate) {
      return res.status(409).json({ success: false, message: 'Nama kategori sudah ada' });
    }

    const data = await Kategori.create({ nama, deskripsi: deskripsi || null });
    return res.status(201).json({
      success: true,
      message: 'Kategori berhasil ditambahkan',
      data,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan kategori',
    });
  }
};

// PUT /api/kategori/:id
exports.updateKategori = async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID kategori tidak valid' });
    }

    const body = req.body || {};
    const nama = cleanSpaces(body.nama);
    const deskripsi = cleanSpaces(body.deskripsi);

    if (!nama) {
      return res.status(400).json({ success: false, message: 'Nama kategori wajib diisi' });
    }
    if (nama.length < 2 || nama.length > 100 || !KATEGORI_NAMA_REGEX.test(nama) || !HAS_LETTER_REGEX.test(nama)) {
      return res.status(400).json({
        success: false,
        message: 'Nama kategori minimal 2 huruf, maksimal 100 karakter, dan tidak boleh mengandung simbol khusus',
      });
    }

    const kategori = await Kategori.findByPk(id);
    if (!kategori) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan' });
    }

    const duplicate = await Kategori.findOne({
      where: {
        nama: { [Op.iLike]: nama },
        id_kategori: { [Op.ne]: id },
      },
    });
    if (duplicate) {
      return res.status(409).json({ success: false, message: 'Nama kategori sudah ada' });
    }

    await kategori.update({ nama, deskripsi: deskripsi || null });
    return res.status(200).json({
      success: true,
      message: 'Kategori berhasil diperbarui',
      data: kategori,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui kategori',
    });
  }
};

// DELETE /api/kategori/:id
exports.deleteKategori = async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID kategori tidak valid' });
    }

    const totalProduk = await Produk.count({ where: { id_kategori: id } });
    if (totalProduk > 0) {
      return res.status(409).json({
        success: false,
        message: 'Kategori tidak dapat dihapus karena masih digunakan oleh produk',
      });
    }

    const deleted = await Kategori.destroy({ where: { id_kategori: id } });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan' });
    }

    return res.status(200).json({ success: true, message: 'Kategori berhasil dihapus' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Kategori tidak dapat dihapus karena masih digunakan oleh produk',
      });
    }
    console.error(error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus kategori',
    });
  }
};
