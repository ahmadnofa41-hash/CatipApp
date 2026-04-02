const express = require('express');
const router = express.Router();
const pelangganController = require('../controllers/pelangganController');
const pelangganLaporanController = require('../controllers/pelangganLaporanController');
const authMiddleware = require('../middleware/auth');
const adminMiddleware = require('../middleware/adminMiddleware');
const { pelangganMiddleware } = require('../middleware/pelangganMiddleware');
const validateProfile = require('../middleware/profileValidation');

// CRUD Pelanggan (existing routes)
router.post('/', authMiddleware, adminMiddleware, pelangganController.createPelanggan);
router.post('/with-user', authMiddleware, adminMiddleware, pelangganController.createPelangganWithUser);
router.get('/', authMiddleware, pelangganController.getAllPelanggan);
router.get('/dashboard', authMiddleware, pelangganController.getDashboardPelanggan);
router.get('/user/:userId', authMiddleware, pelangganController.getPelangganByUserId);
router.put('/:id', authMiddleware, pelangganController.updatePelanggan);
router.put('/user/:userId', authMiddleware, pelangganController.updatePelangganByUserId);
router.patch('/:id/toggle-status', authMiddleware, adminMiddleware, pelangganController.togglePelangganStatus);
router.patch('/:id/lokasi', authMiddleware, pelangganController.updateLokasiPelanggan);
router.delete('/:id', authMiddleware, pelangganController.deletePelanggan);

// Export Laporan Pelanggan (new routes)
router.get('/laporan/download/:type', authMiddleware, validateProfile, pelangganMiddleware, pelangganLaporanController.downloadLaporan);

module.exports = router;