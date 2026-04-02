const express = require('express');
const router = express.Router();
const transaksiItemsController = require('../controllers/transaksiItemsController');
const authMiddleware = require('../middleware/auth');

router.get('/transaksi/:transaksiId', authMiddleware, transaksiItemsController.getItemsByTransaksi);
router.post('/', authMiddleware, transaksiItemsController.createItems);

module.exports = router;
