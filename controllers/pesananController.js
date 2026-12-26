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

// POST /api/pesanan
const createPesanan = async (req, res) => {
  const { id_pelanggan, tanggal_target, catatan, detail_pesanan } = req.body || {};

  const idPelanggan = parsePositiveInt(id_pelanggan);
  if (!idPelanggan) {
    return res.status(400).json({ message: 'Pelanggan wajib dipilih dan ID harus valid' });
  }

  if (!isValidDateString(tanggal_target)) {
    return res.status(400).json({
      message: 'Tanggal target selesai wajib diisi dengan format YYYY-MM-DD',
    });
  }

  const today = getTodayWIB();
  if (tanggal_target < today) {
    return res.status(400).json({
      message: `Tanggal target selesai tidak boleh sebelum hari ini (${today})`,
    });
  }

  let catatanBersih = null;
  if (catatan !== undefined && catatan !== null) {
    if (typeof catatan !== 'string') {
      return res.status(400).json({ message: 'Catatan harus berupa teks' });
    }
    catatanBersih = catatan.trim() || null;
  }

  if (!Array.isArray(detail_pesanan) || detail_pesanan.length === 0) {
    return res.status(400).json({ message: 'Pesanan wajib memiliki minimal satu baris produk' });
  }

  const normalizedItems = [];
  for (let i = 0; i < detail_pesanan.length; i += 1) {
    const item = detail_pesanan[i] || {};
    const idProduk = parsePositiveInt(item.id_produk);
    const jumlah = parsePositiveInt(item.jumlah);

    if (!idProduk) {
      return res.status(400).json({ message: `Baris ${i + 1}: id_produk tidak valid` });
    }
    if (!jumlah) {
      return res.status(400).json({ message: `Baris ${i + 1}: jumlah harus bilangan bulat positif` });
    }

    let pathGambar = null;
    if (item.path_gambar_desain !== undefined && item.path_gambar_desain !== null) {
      if (typeof item.path_gambar_desain !== 'string') {
        return res.status(400).json({ message: `Baris ${i + 1}: path_gambar_desain harus berupa teks` });
      }
      const trimmedPath = item.path_gambar_desain.trim();
      if (trimmedPath.length > 255) {
        return res.status(400).json({
          message: `Baris ${i + 1}: path_gambar_desain maksimal 255 karakter`,
        });
      }
      pathGambar = trimmedPath || null;
    }

    normalizedItems.push({ id_produk: idProduk, jumlah, path_gambar_desain: pathGambar });
  }

  const t = await sequelize.transaction();
  try {
    const pelanggan = await Pelanggan.findByPk(idPelanggan, { transaction: t });
    if (!pelanggan) {
      await t.rollback();
      return res.status(404).json({ message: 'Pelanggan tidak ditemukan' });
    }

    let totalHarga = 0;
    const detailSiapSimpan = [];

    for (let i = 0; i < normalizedItems.length; i += 1) {
      const item = normalizedItems[i];
      const produk = await Produk.findByPk(item.id_produk, { transaction: t });

      if (!produk) {
        await t.rollback();
        return res.status(404).json({
          message: `Baris ${i + 1}: produk dengan ID ${item.id_produk} tidak ditemukan`,
        });
      }

      if (produk.status !== 'Tersedia') {
        await t.rollback();
        return res.status(400).json({
          message: `Produk "${produk.nama}" berstatus Tidak tersedia dan tidak dapat dipesan`,
        });
      }

      if (item.jumlah < produk.minimal_order) {
        await t.rollback();
        return res.status(400).json({
          message: `Jumlah pesanan untuk "${produk.nama}" minimal ${produk.minimal_order}`,
        });
      }

      const hargaSatuan = Number(produk.harga);
      const subtotal = Math.round(hargaSatuan * item.jumlah * 100) / 100;
      totalHarga = Math.round((totalHarga + subtotal) * 100) / 100;

      detailSiapSimpan.push({
        id_produk: item.id_produk,
        jumlah: item.jumlah,
        harga_satuan: hargaSatuan,
        subtotal,
        path_gambar_desain: item.path_gambar_desain,
      });
    }

    const pesananBaru = await Pesanan.create(
      {
        id_pelanggan: idPelanggan,
        tanggal_pesan: today,
        tanggal_target,
        status: 'Diterima',
        catatan: catatanBersih,
        total_harga: totalHarga,
      },
      { transaction: t }
    );

    const rowsDenganId = detailSiapSimpan.map((row) => ({
      ...row,
      id_pesanan: pesananBaru.id_pesanan,
    }));

    await DetailPesanan.bulkCreate(rowsDenganId, { transaction: t });
    await t.commit();

    const pesananLengkap = await Pesanan.findByPk(pesananBaru.id_pesanan, {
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

    return res.status(201).json({
      message: 'Pesanan berhasil dibuat',
      data: pesananLengkap,
    });
  } catch (error) {
    if (t && !t.finished) {
      await t.rollback();
    }
    console.error('Error createPesanan:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
};

// PUT /api/pesanan/:id
const updatePesanan = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'ID pesanan tidak valid' });
    }

    const pesanan = await Pesanan.findByPk(id);
    if (!pesanan) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan' });
    }

    const { tanggal_target, status, catatan } = req.body || {};
    const updateData = {};

    if (tanggal_target !== undefined) {
      if (!isValidDateString(tanggal_target)) {
        return res.status(400).json({ message: 'Format tanggal_target harus YYYY-MM-DD' });
      }
      const tanggalPesan = String(pesanan.tanggal_pesan).slice(0, 10);
      if (tanggal_target < tanggalPesan) {
        return res.status(400).json({
          message: `Tanggal target selesai tidak boleh sebelum tanggal pesan (${tanggalPesan})`,
        });
      }
      updateData.tanggal_target = tanggal_target;
    }

    if (status !== undefined) {
      if (!VALID_STATUS.includes(status)) {
        return res.status(400).json({
          message: `Status tidak valid. Pilihan: ${VALID_STATUS.join(', ')}`,
        });
      }
      updateData.status = status;
    }

    if (catatan !== undefined) {
      if (catatan !== null && typeof catatan !== 'string') {
        return res.status(400).json({ message: 'Catatan harus berupa teks' });
      }
      updateData.catatan = catatan === null ? null : catatan.trim() || null;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: 'Tidak ada data yang diperbarui' });
    }

    await pesanan.update(updateData);

    return res.status(200).json({
      message: 'Pesanan berhasil diperbarui',
      data: pesanan,
    });
  } catch (error) {
    console.error('Error updatePesanan:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
};

// DELETE /api/pesanan/:id
const deletePesanan = async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ message: 'ID pesanan tidak valid' });
  }

  const t = await sequelize.transaction();
  try {
    const pesanan = await Pesanan.findByPk(id, { transaction: t });
    if (!pesanan) {
      await t.rollback();
      return res.status(404).json({ message: 'Pesanan tidak ditemukan' });
    }

    await DetailPesanan.destroy({ where: { id_pesanan: id }, transaction: t });
    await pesanan.destroy({ transaction: t });
    await t.commit();

    return res.status(200).json({
      message: 'Pesanan beserta seluruh detail produknya berhasil dihapus',
    });
  } catch (error) {
    if (t && !t.finished) {
      await t.rollback();
    }
    console.error('Error deletePesanan:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
};

module.exports = {
  getAllPesanan,
  getPesananById,
  createPesanan,
  updatePesanan,
  deletePesanan,
};
