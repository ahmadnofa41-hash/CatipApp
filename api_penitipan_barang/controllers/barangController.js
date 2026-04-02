const db = require('../config/database');
const fs = require('fs');
const path = require('path');

exports.createBarang = async (req, res) => {
  try {
    const { nama, harga, stok, kategori, deskripsi, status } = req.body;
    const foto = req.file ? `/uploads/barang/${req.file.filename}` : null;
    
    const [result] = await db.query(
      'INSERT INTO barang (nama, harga, stok, kategori, deskripsi, foto, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [nama, harga, stok, kategori || null, deskripsi || null, foto, status || 'aktif']
    );
    
    res.status(201).json({ 
      message: 'Barang berhasil dibuat', 
      barangId: result.insertId,
      foto: foto 
    });
  } catch (error) {
    // Hapus file jika ada error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.getAllBarang = async (req, res) => {
  try {
    const [barang] = await db.query('SELECT * FROM barang');
    res.json(barang || []);
  } catch (error) {
    console.error('Error in getAllBarang:', error);
    // Return empty array instead of error for missing tables
    res.json([]);
  }
};

exports.getBarangById = async (req, res) => {
  try {
    const { id } = req.params;
    const [barang] = await db.query('SELECT * FROM barang WHERE id_barang = ?', [id]);
    
    if (barang.length === 0) {
      return res.status(404).json({ message: 'Barang tidak ditemukan' });
    }
    
    res.json(barang[0]);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.updateBarang = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, harga, stok, kategori, deskripsi, status } = req.body;
    
    console.log('📝 Update Barang - ID:', id);
    console.log('📝 Update Barang - Data:', { nama, harga, stok, kategori, deskripsi, status });
    console.log('📝 Update Barang - File:', req.file);
    
    // Jika ada file baru, hapus file lama
    let foto = null;
    if (req.file) {
      foto = `/uploads/barang/${req.file.filename}`;
      
      // Ambil foto lama untuk dihapus
      const [oldData] = await db.query('SELECT foto FROM barang WHERE id_barang = ?', [id]);
      if (oldData.length > 0 && oldData[0].foto) {
        const oldFilePath = path.join(__dirname, '..', oldData[0].foto);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
    }
    
    // Pastikan field kosong dikirim sebagai NULL ke database
    const kategoriValue = kategori && kategori.trim() !== '' ? kategori : null;
    const deskripsiValue = deskripsi && deskripsi.trim() !== '' ? deskripsi : null;
    const statusValue = status || 'aktif';
    
    // Update query - hanya update foto jika ada file baru
    if (foto) {
      await db.query(
        'UPDATE barang SET nama = ?, harga = ?, stok = ?, kategori = ?, deskripsi = ?, foto = ?, status = ? WHERE id_barang = ?',
        [nama, harga, stok, kategoriValue, deskripsiValue, foto, statusValue, id]
      );
    } else {
      await db.query(
        'UPDATE barang SET nama = ?, harga = ?, stok = ?, kategori = ?, deskripsi = ?, status = ? WHERE id_barang = ?',
        [nama, harga, stok, kategoriValue, deskripsiValue, statusValue, id]
      );
    }
    
    console.log('✅ Barang berhasil diupdate');
    res.json({ message: 'Barang berhasil diupdate', foto: foto });
  } catch (error) {
    console.error('❌ Error update barang:', error);
    // Hapus file baru jika ada error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.deleteBarang = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Ambil data barang untuk hapus file foto
    const [barang] = await db.query('SELECT foto FROM barang WHERE id_barang = ?', [id]);
    
    // Hapus dari database
    await db.query('DELETE FROM barang WHERE id_barang = ?', [id]);
    
    // Hapus file foto jika ada
    if (barang.length > 0 && barang[0].foto) {
      const filePath = path.join(__dirname, '..', barang[0].foto);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    res.json({ message: 'Barang berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.getPopularBarang = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    
    const [barang] = await db.query(`
      SELECT 
        b.id_barang,
        b.nama,
        b.foto,
        b.harga,
        b.kategori,
        b.stok,
        COALESCE(SUM(ti.jumlah_dibutuhkan), 0) as total_terjual
      FROM barang b
      LEFT JOIN transaksi_items ti ON b.id_barang = ti.id_barang
      WHERE b.status = 'aktif'
      GROUP BY b.id_barang
      ORDER BY total_terjual DESC, b.nama ASC
      LIMIT ?
    `, [limit]);
    
    res.json(barang || []);
  } catch (error) {
    console.error('Error in getPopularBarang:', error);
    res.json([]);
  }
};

exports.getLatestBarang = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    
    const [barang] = await db.query(`
      SELECT 
        id_barang,
        nama,
        foto,
        harga,
        kategori,
        stok,
        created_at
      FROM barang
      WHERE status = 'aktif'
      ORDER BY created_at DESC
      LIMIT ?
    `, [limit]);
    
    res.json(barang || []);
  } catch (error) {
    console.error('Error in getLatestBarang:', error);
    res.json([]);
  }
};