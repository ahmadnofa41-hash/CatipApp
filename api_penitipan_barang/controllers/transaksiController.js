const db = require('../config/database');
const { reduceStock, restoreStock, validateStockAvailability } = require('./stockHelper');

exports.createTransaksi = async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    const { nominal, tgl_transaksi, status, pemasok_id, pelanggan_id, items, request_id } = req.body;
    
    console.log('🔄 Creating transaksi:', { request_id, items_count: items?.length });
    
    // Validasi items
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Items harus diisi minimal 1 barang' });
    }
    
    // Jika bukan dari request (transaksi langsung), validasi dan kurangi stok
    if (!request_id) {
      console.log('📦 Transaksi langsung - validasi dan kurangi stok');
      // Validasi stok untuk semua items
      await validateStockAvailability(connection, items);
    } else {
      console.log('📋 Transaksi dari request - stok sudah dikurangi saat request dibuat');
    }
    
    // Insert transaksi header dengan status_pengantaran default
    const [result] = await connection.query(
      'INSERT INTO transaksi (nominal, tgl_transaksi, status, pemasok_id, pelanggan_id, status_pengantaran) VALUES (?, ?, ?, ?, ?, ?)',
      [nominal, tgl_transaksi, status || 'unpaid', pemasok_id || null, pelanggan_id || null, 'belum_diantar']
    );
    
    const transaksiId = result.insertId;
    
    // Insert transaksi items
    if (items && items.length > 0) {
      for (const item of items) {
        await connection.query(
          'INSERT INTO transaksi_items (id_transaksi, id_barang, jumlah_dibutuhkan, harga) VALUES (?, ?, ?, ?)',
          [transaksiId, item.barang_id, item.jumlah, item.harga]
        );
        
        // Kurangi stok barang HANYA jika bukan dari request
        if (!request_id) {
          console.log('📦 Mengurangi stok untuk barang:', item.barang_id, 'jumlah:', item.jumlah);
          await reduceStock(connection, item.barang_id, item.jumlah);
        }
      }
    }
    
    await connection.commit();
    res.status(201).json({ message: 'Transaksi berhasil dibuat', transaksiId });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  } finally {
    connection.release();
  }
};

exports.getAllTransaksi = async (req, res) => {
  try {
    let query = `
      SELECT t.*, 
        penitip.nama as pemasok_nama,
        pelanggan.nama as pelanggan_nama,
        pelanggan.nama_toko as warung_nama,
        COUNT(DISTINCT ti.id_barang) as jumlah_jenis_barang
      FROM transaksi t
      LEFT JOIN penitip ON t.pemasok_id = penitip.id_penitip
      LEFT JOIN pelanggan ON t.pelanggan_id = pelanggan.id_pelanggan
      LEFT JOIN transaksi_items ti ON t.id_transaksi = ti.id_transaksi`;
    
    let params = [];
    
    // Filter berdasarkan role
    if (req.userRole === 'pemasok') {
      // Get pemasok ID first
      const [pemasok] = await db.query('SELECT id_penitip FROM penitip WHERE id_user = ?', [req.userId]);
      if (pemasok.length === 0) {
        return res.json([]);
      }
      query += ' WHERE t.pemasok_id = ?';
      params.push(pemasok[0].id_penitip);
    } else if (req.userRole === 'pelanggan') {
      // Get pelanggan ID first
      const [pelanggan] = await db.query('SELECT id_pelanggan FROM pelanggan WHERE id_user = ?', [req.userId]);
      if (pelanggan.length === 0) {
        return res.json([]);
      }
      query += ' WHERE t.pelanggan_id = ?';
      params.push(pelanggan[0].id_pelanggan);
    }
    
    query += `
      GROUP BY t.id_transaksi
      ORDER BY t.created_at DESC`;
    
    const [transaksi] = await db.query(query, params);
    res.json(transaksi || []);
  } catch (error) {
    console.error('Error in getAllTransaksi:', error);
    res.json([]);
  }
};

exports.getTransaksiById = async (req, res) => {
  try {
    const { id } = req.params;
    const [transaksi] = await db.query(`
      SELECT t.*, 
        penitip.nama as pemasok_nama,
        penitip.latitude as pemasok_latitude,
        penitip.longitude as pemasok_longitude,
        pelanggan.nama as pelanggan_nama,
        pelanggan.nama_toko,
        pelanggan.alamat_toko,
        pelanggan.toko_latitude,
        pelanggan.toko_longtitude as toko_longitude
      FROM transaksi t
      LEFT JOIN penitip ON t.pemasok_id = penitip.id_penitip
      LEFT JOIN pelanggan ON t.pelanggan_id = pelanggan.id_pelanggan
      WHERE t.id_transaksi = ?
    `, [id]);
    
    if (transaksi.length === 0) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
    }
    
    console.log('🗺️ Transaksi location data:', {
      toko_latitude: transaksi[0].toko_latitude,
      toko_longitude: transaksi[0].toko_longitude,
      nama_toko: transaksi[0].nama_toko,
      alamat_toko: transaksi[0].alamat_toko
    });
    
    // Get items
    const [items] = await db.query(`
      SELECT ti.*, b.nama as barang_nama
      FROM transaksi_items ti
      LEFT JOIN barang b ON ti.id_barang = b.id_barang
      WHERE ti.id_transaksi = ?
    `, [id]);
    
    res.json({ ...transaksi[0], items: items || [] });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.updateTransaksi = async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    const { id } = req.params;
    const { nominal, tgl_transaksi, status, pelanggan_id, items, request_id } = req.body;
    
    console.log('🔄 Updating transaksi:', { id, request_id, items_count: items?.length });
    
    // Ambil data transaksi lama untuk restore stok jika perlu
    const [oldTransaksi] = await connection.query('SELECT * FROM transaksi WHERE id_transaksi = ?', [id]);
    if (oldTransaksi.length === 0) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
    }
    
    // Ambil items lama untuk restore stok jika perlu
    const [oldItems] = await connection.query(
      'SELECT id_barang, jumlah_dibutuhkan FROM transaksi_items WHERE id_transaksi = ?',
      [id]
    );
    
    // Jika bukan dari request, kembalikan stok dari items lama
    if (!request_id && oldItems.length > 0) {
      console.log('🔄 Mengembalikan stok dari items lama (transaksi langsung)');
      for (const item of oldItems) {
        await restoreStock(connection, item.id_barang, item.jumlah_dibutuhkan);
      }
    }
    
    // Build dynamic update query untuk transaksi header
    let updateFields = [];
    let updateValues = [];
    
    if (nominal !== undefined) {
      updateFields.push('nominal = ?');
      updateValues.push(nominal);
    }
    if (tgl_transaksi !== undefined) {
      updateFields.push('tgl_transaksi = ?');
      const dateOnly = tgl_transaksi.split('T')[0];
      updateValues.push(dateOnly);
    }
    if (status !== undefined) {
      updateFields.push('status = ?');
      updateValues.push(status);
    }
    if (pelanggan_id !== undefined) {
      updateFields.push('pelanggan_id = ?');
      updateValues.push(pelanggan_id || null);
    }
    
    if (updateFields.length > 0) {
      updateValues.push(id);
      await connection.query(
        `UPDATE transaksi SET ${updateFields.join(', ')} WHERE id_transaksi = ?`,
        updateValues
      );
    }
    
    // Update items jika ada
    if (items && items.length > 0) {
      // Hapus items lama
      await connection.query('DELETE FROM transaksi_items WHERE id_transaksi = ?', [id]);
      
      // Insert items baru
      for (const item of items) {
        await connection.query(
          'INSERT INTO transaksi_items (id_transaksi, id_barang, jumlah_dibutuhkan, harga) VALUES (?, ?, ?, ?)',
          [id, item.barang_id, item.jumlah, item.harga]
        );
        
        // Kurangi stok barang HANYA jika bukan dari request
        if (!request_id) {
          console.log('📦 Mengurangi stok untuk barang baru:', item.barang_id, 'jumlah:', item.jumlah);
          await reduceStock(connection, item.barang_id, item.jumlah);
        }
      }
    }
    
    await connection.commit();
    res.json({ message: 'Transaksi berhasil diupdate' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  } finally {
    connection.release();
  }
};

exports.updateStatusTransaksi = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    await db.query('UPDATE transaksi SET status = ? WHERE id_transaksi = ?', [status, id]);
    
    res.json({ message: 'Status transaksi berhasil diupdate' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

// Update status pengantaran
exports.updateStatusPengantaran = async (req, res) => {
  try {
    const { id } = req.params;
    const { status_pengantaran, catatan_pengantaran, latitude_pengantaran, longitude_pengantaran } = req.body;
    
    let updateFields = ['status_pengantaran = ?'];
    let updateValues = [status_pengantaran];
    
    if (catatan_pengantaran !== undefined) {
      updateFields.push('catatan_pengantaran = ?');
      updateValues.push(catatan_pengantaran);
    }
    
    if (latitude_pengantaran !== undefined && longitude_pengantaran !== undefined) {
      updateFields.push('latitude_pengantaran = ?', 'longitude_pengantaran = ?');
      updateValues.push(latitude_pengantaran, longitude_pengantaran);
    }
    
    updateValues.push(id);
    
    await db.query(
      `UPDATE transaksi SET ${updateFields.join(', ')} WHERE id_transaksi = ?`,
      updateValues
    );
    
    res.json({ message: 'Status pengantaran berhasil diupdate' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

// Upload bukti pengantaran
exports.uploadBuktiPengantaran = async (req, res) => {
  try {
    const { id } = req.params;
    const { catatan_pengantaran } = req.body;
    
    console.log('📸 Upload bukti controller - ID:', id);
    console.log('📸 Upload bukti controller - File:', req.file);
    console.log('📸 Upload bukti controller - Body:', req.body);
    
    let updateFields = [];
    let updateValues = [];
    
    if (req.file) {
      updateFields.push('bukti_pengantaran = ?');
      updateValues.push(`/uploads/pengantaran/${req.file.filename}`);
      console.log('📸 File path will be:', `/uploads/pengantaran/${req.file.filename}`);
    } else {
      console.log('⚠️ No file received in upload');
      return res.status(400).json({ message: 'File bukti pengantaran harus diupload' });
    }
    
    if (catatan_pengantaran) {
      updateFields.push('catatan_pengantaran = ?');
      updateValues.push(catatan_pengantaran);
    }
    
    updateValues.push(id);
    
    const query = `UPDATE transaksi SET ${updateFields.join(', ')} WHERE id_transaksi = ?`;
    console.log('📸 SQL Query:', query);
    console.log('📸 SQL Values:', updateValues);
    
    await db.query(query, updateValues);
    
    res.json({ 
      message: 'Bukti pengantaran berhasil diupload',
      file_path: `/uploads/pengantaran/${req.file.filename}`
    });
  } catch (error) {
    console.error('❌ Upload bukti error:', error);
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.deleteTransaksi = async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    const { id } = req.params;
    const { request_id } = req.body; // Tambahkan parameter untuk mengetahui apakah dari request
    
    console.log('🗑️ Deleting transaksi:', { id, request_id });
    
    // Ambil items untuk kembalikan stok jika perlu
    const [items] = await connection.query(
      'SELECT id_barang, jumlah_dibutuhkan FROM transaksi_items WHERE id_transaksi = ?',
      [id]
    );
    
    // Kembalikan stok HANYA jika bukan dari request (transaksi langsung)
    if (!request_id && items.length > 0) {
      console.log('🔄 Mengembalikan stok (transaksi langsung dihapus)');
      for (const item of items) {
        await restoreStock(connection, item.id_barang, item.jumlah_dibutuhkan);
      }
    } else if (request_id) {
      console.log('📋 Transaksi dari request dihapus - stok tidak dikembalikan');
    }
    
    // Hapus transaksi (items akan terhapus otomatis karena CASCADE)
    await connection.query('DELETE FROM transaksi WHERE id_transaksi = ?', [id]);
    
    await connection.commit();
    
    const message = request_id 
      ? 'Transaksi berhasil dihapus'
      : 'Transaksi berhasil dihapus dan stok dikembalikan';
    
    res.json({ message });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  } finally {
    connection.release();
  }
};