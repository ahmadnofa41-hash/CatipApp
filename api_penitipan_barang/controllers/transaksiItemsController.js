const db = require('../config/database');

exports.getItemsByTransaksi = async (req, res) => {
  try {
    const { transaksiId } = req.params;
    const [items] = await db.query(`
      SELECT ti.*, b.nama as barang_nama
      FROM transaksi_items ti
      LEFT JOIN barang b ON ti.barang_id = b.id
      WHERE ti.id_transaksi = ?
    `, [transaksiId]);
    res.json(items || []);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.createItems = async (req, res) => {
  try {
    const { transaksi_id, items } = req.body;
    
    for (const item of items) {
      await db.query(
        'INSERT INTO transaksi_items (id_transaksi, id_barang, jumlah_dibutuhkan, harga) VALUES (?, ?, ?, ?)',
        [transaksi_id, item.barang_id, item.jumlah_dibutuhkan, item.harga]
      );
    }
    
    res.status(201).json({ message: 'Items berhasil ditambahkan' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};
