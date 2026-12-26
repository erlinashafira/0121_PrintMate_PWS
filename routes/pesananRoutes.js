const express = require('express');
const router = express.Router();
const {
  getAllPesanan,
  getPesananById,
  createPesanan,
  updatePesanan,
  deletePesanan,
} = require('../controllers/pesananController');
const { verifyToken } = require('../middlewares/authMiddleware');

router.use(verifyToken);

router.get('/', getAllPesanan);
router.get('/:id', getPesananById);
router.post('/', createPesanan);
router.put('/:id', updatePesanan);
router.delete('/:id', deletePesanan);

module.exports = router;
