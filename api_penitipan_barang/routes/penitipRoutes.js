const express = require('express');
const router = express.Router();
const penitipController = require('../controllers/penitipController');
const pemasokLaporanController = require('../controllers/pemasokLaporanController');
const authMiddleware = require('../middleware/auth');
const adminMiddleware = require('../middleware/adminMiddleware');
const { pemasokMiddleware } = require('../middleware/pemasokMiddleware');
const validateProfile = require('../middleware/profileValidation');

// CRUD Penitip (existing routes)
router.post('/', authMiddleware, adminMiddleware, penitipController.createPenitip);
router.post('/with-user', authMiddleware, adminMiddleware, penitipController.createPenitipWithUser);
router.get('/', authMiddleware, penitipController.getAllPenitip);
router.get('/:id', authMiddleware, penitipController.getPenitipById);
router.get('/user/:userId', authMiddleware, penitipController.getPenitipByUserId);
router.put('/:id', authMiddleware, penitipController.updatePenitip);
router.put('/user/:userId', authMiddleware, penitipController.updatePenitipByUserId);
router.patch('/:id/toggle-status', authMiddleware, adminMiddleware, penitipController.togglePemasokStatus);
router.patch('/:id/lokasi', authMiddleware, penitipController.updateLokasiPemasok);
router.delete('/:id', authMiddleware, penitipController.deletePenitip);

// Export Laporan Pemasok (new routes)
router.get('/laporan/download/:type', authMiddleware, validateProfile, pemasokMiddleware, pemasokLaporanController.downloadLaporan);

module.exports = router;
