const express = require('express');
const router = express.Router();
const barangController = require('../controllers/barangController');
const authMiddleware = require('../middleware/auth');
const validateProfile = require('../middleware/profileValidation');
const upload = require('../middleware/upload');

router.post('/', authMiddleware, validateProfile, upload.single('foto'), barangController.createBarang);
router.get('/', authMiddleware, validateProfile, barangController.getAllBarang);
router.get('/popular', authMiddleware, validateProfile, barangController.getPopularBarang);
router.get('/latest', authMiddleware, validateProfile, barangController.getLatestBarang);
router.get('/:id', authMiddleware, validateProfile, barangController.getBarangById);
router.put('/:id', authMiddleware, validateProfile, upload.single('foto'), barangController.updateBarang);
router.delete('/:id', authMiddleware, validateProfile, barangController.deleteBarang);

module.exports = router;