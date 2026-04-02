const express = require('express');
const router = express.Router();
const transaksiController = require('../controllers/transaksiController');
const authMiddleware = require('../middleware/auth');
const validateProfile = require('../middleware/profileValidation');
const { pemasokMiddleware } = require('../middleware/pemasokMiddleware');
const upload = require('../middleware/upload');

// Pemasok bisa create transaksi
router.post('/', authMiddleware, validateProfile, pemasokMiddleware, transaksiController.createTransaksi);

// Semua role bisa read transaksi
router.get('/', authMiddleware, validateProfile, transaksiController.getAllTransaksi);
router.get('/:id', authMiddleware, validateProfile, transaksiController.getTransaksiById);

// Pemasok bisa update transaksi
router.put('/:id', authMiddleware, validateProfile, pemasokMiddleware, transaksiController.updateTransaksi);
router.patch('/:id/status', authMiddleware, validateProfile, pemasokMiddleware, transaksiController.updateStatusTransaksi);

// Routes untuk pengantaran terintegrasi
router.patch('/:id/status-pengantaran', authMiddleware, validateProfile, pemasokMiddleware, transaksiController.updateStatusPengantaran);
router.post('/:id/bukti-pengantaran', authMiddleware, validateProfile, pemasokMiddleware, upload.single('bukti'), transaksiController.uploadBuktiPengantaran);

// Pemasok bisa delete transaksi
router.delete('/:id', authMiddleware, validateProfile, pemasokMiddleware, transaksiController.deleteTransaksi);

module.exports = router;