const express = require('express');
const router = express.Router();
const bahanBakuController = require('../controllers/bahanBakuController');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');

router.use(verifyToken, requireRole('Pengelola'));

router.get('/', bahanBakuController.getAllBahanBaku);
router.get('/:id', bahanBakuController.getBahanBakuById);
router.post('/', bahanBakuController.createBahanBaku);
router.put('/:id', bahanBakuController.updateBahanBaku);
router.delete('/:id', bahanBakuController.deleteBahanBaku);

module.exports = router;
