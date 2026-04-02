const db = require('../config/database');
const { reduceStock, restoreStock, validateStockAvailability } = require('./stockHelper');

// Pelanggan membuat request barang baru (bisa multiple items)
exports.createRequestBarang = async (req, res) => {
  try {
    if (req.userRole !== 'pelanggan') {
      return res.status(403).json({ message: 'Hanya pelanggan yang bisa request barang' });
    }

    const { items, tanggal_pengiriman_diinginkan, status } = req.body;
    
    // Validasi items wajib ada dan array
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Items harus diisi minimal 1 barang' });
    }
    
    // Validasi setiap item
    for (const item of items) {
      if (!item.barang_id) {
        return res.status(400).json({ message: 'Setiap item harus memiliki barang_id' });
      }
      const [barang] = await db.query('SELECT id_barang FROM barang WHERE id_barang = ?', [item.barang_id]);
      if (barang.length === 0) {
        return res.status(400).json({ message: `Barang dengan ID ${item.barang_id} tidak ditemukan` });
      }
    }
    
    // Ambil pelanggan_id dari user_id
    const [pelanggan] = await db.query('SELECT id_pelanggan FROM pelanggan WHERE id_user = ?', [req.userId]);
    if (pelanggan.length === 0) {
      return res.status(404).json({ message: 'Profil pelanggan tidak ditemukan' });
    }

    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();
      
      // Insert request_barang dengan status
      const requestStatus = status || 'pending';
      
      // Validasi stok jika status pending
      if (requestStatus === 'pending') {
        console.log('📋 Create request: status pending - KURANGI STOK');
        await validateStockAvailability(connection, items);
      } else {
        console.log('📋 Create request: status draft - TIDAK ADA PERUBAHAN STOK');
      }
      
      const [result] = await connection.query(
        'INSERT INTO request_barang (pelanggan_id, tanggal_request, tanggal_pengiriman_diinginkan, status) VALUES (?, CURDATE(), ?, ?)',
        [pelanggan[0].id_pelanggan, tanggal_pengiriman_diinginkan || null, requestStatus]
      );
      
      const requestId = result.insertId;
      
      // Insert items dan kurangi stok jika status pending
      for (const item of items) {
        const jumlah = item.jumlah_dibutuhkan || 1;
        
        await connection.query(
          'INSERT INTO request_barang_items (id_request_barang, id_barang, jumlah_dibutuhkan, harga_estimasi) VALUES (?, ?, ?, ?)',
          [requestId, item.barang_id, jumlah, item.harga_estimasi || null]
        );
        
        // Kurangi stok jika status pending (dengan auto status & notifikasi)
        if (requestStatus === 'pending') {
          console.log(`📋 Mengurangi stok untuk barang: ${item.barang_id}, jumlah: ${jumlah}`);
          await reduceStock(connection, item.barang_id, jumlah);
        }
      }
      
      await connection.commit();
      res.status(201).json({ message: 'Request barang berhasil dibuat', id: requestId });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

// Admin melihat semua request, pelanggan hanya melihat request sendiri
exports.getAllRequestBarang = async (req, res) => {
  try {
    let query = `
      SELECT 
        rb.id_request_barang,
        rb.pelanggan_id,
        rb.tanggal_request,
        rb.tanggal_pengiriman_diinginkan,
        rb.status,
        rb.catatan_admin,
        rb.created_at,
        rb.updated_at,
        p.nama as pelanggan_nama,
        p.nama_toko,
        p.id_penitip,
        pm.nama as pemasok_nama
      FROM request_barang rb
      JOIN pelanggan p ON rb.pelanggan_id = p.id_pelanggan
      LEFT JOIN penitip pm ON p.id_penitip = pm.id_penitip
    `;
    let params = [];

    if (req.userRole === 'pelanggan') {
      const [pelanggan] = await db.query('SELECT id_pelanggan FROM pelanggan WHERE id_user = ?', [req.userId]);
      if (pelanggan.length === 0) {
        return res.status(404).json({ message: 'Profil pelanggan tidak ditemukan' });
      }
      query += ' WHERE rb.pelanggan_id = ?';
      params.push(pelanggan[0].id_pelanggan);
    } else if (req.userRole === 'pemasok') {
      // Pemasok hanya bisa lihat request dari pelanggan yang ditugaskan ke mereka
      const [pemasok] = await db.query('SELECT id_penitip FROM penitip WHERE id_user = ?', [req.userId]);
      if (pemasok.length === 0) {
        return res.json([]);
      }
      
      query += ' WHERE p.id_penitip = ? AND rb.status != ?';
      params.push(pemasok[0].id_penitip, 'draft');
    }

    query += ' ORDER BY rb.created_at DESC';
    
    const [requests] = await db.query(query, params);
    
    // Load items untuk setiap request
    for (let request of requests) {
      const [items] = await db.query(`
        SELECT rbi.*, b.nama as nama_barang, b.harga as barang_harga, b.stok as barang_stok, b.foto
        FROM request_barang_items rbi
        JOIN barang b ON rbi.id_barang = b.id_barang
        WHERE rbi.id_request_barang = ?
      `, [request.id_request_barang]);
      request.items = items;
      
      // Hitung total nominal
      request.total_nominal = items.reduce((sum, item) => {
        const harga = item.harga_estimasi || item.barang_harga || 0;
        const qty = item.jumlah_dibutuhkan || 0;
        return sum + (harga * qty);
      }, 0);
    }
    
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

// Ambil request berdasarkan ID
exports.getRequestBarangById = async (req, res) => {
  try {
    const { id } = req.params;
    
    let query = `
      SELECT 
        rb.id_request_barang,
        rb.pelanggan_id,
        rb.tanggal_request,
        rb.tanggal_pengiriman_diinginkan,
        rb.status,
        rb.catatan_admin,
        rb.created_at,
        rb.updated_at,
        p.nama as pelanggan_nama,
        p.nama_toko
      FROM request_barang rb
      JOIN pelanggan p ON rb.pelanggan_id = p.id_pelanggan
      WHERE rb.id_request_barang = ?
    `;

    const [requests] = await db.query(query, [id]);
    
    if (requests.length === 0) {
      return res.status(404).json({ message: 'Request tidak ditemukan' });
    }

    if (req.userRole === 'pelanggan') {
      const [pelanggan] = await db.query('SELECT id_pelanggan FROM pelanggan WHERE id_user = ?', [req.userId]);
      if (pelanggan.length === 0 || requests[0].pelanggan_id !== pelanggan[0].id_pelanggan) {
        return res.status(403).json({ message: 'Akses ditolak' });
      }
    }
    
    // Load items
    const [items] = await db.query(`
      SELECT rbi.*, b.nama as nama_barang, b.harga as barang_harga, b.stok as barang_stok, b.foto
      FROM request_barang_items rbi
      JOIN barang b ON rbi.id_barang = b.id_barang
      WHERE rbi.id_request_barang = ?
    `, [id]);
    
    console.log('📋 Items query result:', items);
    
    const request = requests[0];
    request.items = items;
    
    // Hitung total nominal
    request.total_nominal = items.reduce((sum, item) => {
      const harga = item.harga_estimasi || item.barang_harga || 0;
      const qty = item.jumlah_dibutuhkan || 0;
      return sum + (harga * qty);
    }, 0);
    
    console.log('Request detail response:', { 
      id: request.id_request_barang, 
      nama_toko: request.nama_toko, 
      pelanggan_nama: request.pelanggan_nama,
      items_count: request.items.length,
      items: request.items.map(i => ({ id_barang: i.id_barang, nama_barang: i.nama_barang, jumlah: i.jumlah_dibutuhkan }))
    });
    
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

// Pelanggan update request sendiri (hanya jika status pending)
exports.updateRequestBarang = async (req, res) => {
  try {
    const { id } = req.params;
    const { items, tanggal_pengiriman_diinginkan, status } = req.body;

    // Validasi items wajib ada dan array
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Items harus diisi minimal 1 barang' });
    }
    
    // Validasi setiap item
    for (const item of items) {
      if (!item.barang_id) {
        return res.status(400).json({ message: 'Setiap item harus memiliki barang_id' });
      }
      const [barang] = await db.query('SELECT id_barang FROM barang WHERE id_barang = ?', [item.barang_id]);
      if (barang.length === 0) {
        return res.status(400).json({ message: `Barang dengan ID ${item.barang_id} tidak ditemukan` });
      }
    }

    // Cek apakah request ada dan statusnya
    const [existing] = await db.query('SELECT * FROM request_barang WHERE id_request_barang = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Request tidak ditemukan' });
    }

    // Pelanggan hanya bisa update request sendiri dan yang masih pending
    if (req.userRole === 'pelanggan') {
      const [pelanggan] = await db.query('SELECT id_pelanggan FROM pelanggan WHERE id_user = ?', [req.userId]);
      if (pelanggan.length === 0 || existing[0].pelanggan_id !== pelanggan[0].id_pelanggan) {
        return res.status(403).json({ message: 'Akses ditolak' });
      }
      
      if (existing[0].status !== 'pending' && existing[0].status !== 'draft') {
        return res.status(400).json({ message: 'Request yang sudah diproses tidak bisa diubah' });
      }
    }
    
    await db.query('START TRANSACTION');
    
    try {
      // Update request_barang dengan status jika ada
      const updateStatus = status || existing[0].status;
      await db.query(
        'UPDATE request_barang SET tanggal_pengiriman_diinginkan = ?, status = ? WHERE id_request_barang = ?',
        [tanggal_pengiriman_diinginkan || null, updateStatus, id]
      );
      
      // Hapus items lama
      await db.query('DELETE FROM request_barang_items WHERE id_request_barang = ?', [id]);
      
      // Insert items baru
      for (const item of items) {
        await db.query(
          'INSERT INTO request_barang_items (id_request_barang, id_barang, jumlah_dibutuhkan, harga_estimasi) VALUES (?, ?, ?, ?)',
          [id, item.barang_id, item.jumlah_dibutuhkan || 1, item.harga_estimasi || null]
        );
      }
      
      await db.query('COMMIT');
      res.json({ message: 'Request barang berhasil diupdate' });
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

// Admin update status request
exports.updateStatusRequest = async (req, res) => {
  const connection = await db.getConnection();
  try {
    if (req.userRole !== 'pemasok') {
      return res.status(403).json({ message: 'Hanya pemasok yang bisa update status request' });
    }

    const { id } = req.params;
    const { status, catatan_admin } = req.body;
    
    console.log('Update status request:', { id, status, catatan_admin, body: req.body, params: req.params });
    
    // Validasi status
    const validStatus = ['draft', 'pending', 'proses', 'dibatalkan', 'selesai'];
    if (!status || !validStatus.includes(status)) {
      console.log('Invalid status:', status);
      return res.status(400).json({ message: `Status tidak valid. Status harus salah satu dari: ${validStatus.join(', ')}` });
    }
    
    await connection.beginTransaction();
    
    try {
      // Ambil status lama
      const [existing] = await connection.query('SELECT status FROM request_barang WHERE id_request_barang = ?', [id]);
      if (existing.length === 0) {
        throw new Error('Request tidak ditemukan');
      }
      
      const oldStatus = existing[0].status;
      
      // Ambil items untuk adjust stok
      const [items] = await connection.query(
        'SELECT id_barang, jumlah_dibutuhkan FROM request_barang_items WHERE id_request_barang = ?',
        [id]
      );
      
      // Logic pengurangan/pengembalian stok
      // Jika dari draft/dibatalkan ke pending: kurangi stok (dengan auto status & notifikasi)
      if ((oldStatus === 'draft' || oldStatus === 'dibatalkan') && status === 'pending') {
        console.log('📋 Request status: draft/dibatalkan → pending - KURANGI STOK');
        await validateStockAvailability(connection, items);
        for (const item of items) {
          await reduceStock(connection, item.id_barang, item.jumlah_dibutuhkan);
        }
      }
      
      // Jika dari pending ke dibatalkan: kembalikan stok (dengan auto status)
      if (oldStatus === 'pending' && status === 'dibatalkan') {
        console.log('📋 Request status: pending → dibatalkan - KEMBALIKAN STOK');
        for (const item of items) {
          await restoreStock(connection, item.id_barang, item.jumlah_dibutuhkan);
        }
      }
      
      // Jika dari pending ke proses: stok tetap dikurangi (tidak ada perubahan stok)
      if (oldStatus === 'pending' && status === 'proses') {
        console.log('📋 Request status: pending → proses - STOK TETAP (sudah dikurangi)');
      }
      
      // Jika dari proses ke selesai: stok tetap dikurangi (tidak ada perubahan stok)
      if (oldStatus === 'proses' && status === 'selesai') {
        console.log('📋 Request status: proses → selesai - STOK TETAP (sudah dikurangi)');
      }
      
      // Update status
      await connection.query(
        'UPDATE request_barang SET status = ?, catatan_admin = ? WHERE id_request_barang = ?',
        [status, catatan_admin || '', id]
      );
      
      await connection.commit();
      console.log('Update result: success');
      res.json({ message: 'Status request berhasil diupdate', status });
    } catch (error) {
      await connection.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Error update status:', error);
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  } finally {
    connection.release();
  }
};

// Pelanggan cancel request sendiri (hanya jika status draft atau pending)
exports.cancelRequestBarang = async (req, res) => {
  const connection = await db.getConnection();
  try {
    if (req.userRole !== 'pelanggan') {
      return res.status(403).json({ message: 'Hanya pelanggan yang bisa cancel request' });
    }

    const { id } = req.params;
    
    // Cek apakah request ada dan statusnya
    const [existing] = await connection.query('SELECT * FROM request_barang WHERE id_request_barang = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Request tidak ditemukan' });
    }

    // Pelanggan hanya bisa cancel request sendiri
    const [pelanggan] = await connection.query('SELECT id_pelanggan FROM pelanggan WHERE id_user = ?', [req.userId]);
    if (pelanggan.length === 0 || existing[0].pelanggan_id !== pelanggan[0].id_pelanggan) {
      return res.status(403).json({ message: 'Akses ditolak' });
    }
    
    // Hanya bisa cancel jika status draft atau pending
    if (existing[0].status !== 'draft' && existing[0].status !== 'pending') {
      return res.status(400).json({ message: 'Request hanya bisa dibatalkan saat status draft atau pending' });
    }
    
    await connection.beginTransaction();
    
    try {
      // Jika status pending, kembalikan stok (dengan auto status)
      if (existing[0].status === 'pending') {
        console.log('📋 Cancel request: status pending - KEMBALIKAN STOK');
        const [items] = await connection.query(
          'SELECT id_barang, jumlah_dibutuhkan FROM request_barang_items WHERE id_request_barang = ?',
          [id]
        );
        
        for (const item of items) {
          await restoreStock(connection, item.id_barang, item.jumlah_dibutuhkan);
        }
      } else {
        console.log('📋 Cancel request: status draft - TIDAK ADA PERUBAHAN STOK');
      }
      
      // Update status menjadi dibatalkan
      await connection.query(
        'UPDATE request_barang SET status = ? WHERE id_request_barang = ?',
        ['dibatalkan', id]
      );
      
      await connection.commit();
      res.json({ message: 'Request berhasil dibatalkan' });
    } catch (error) {
      await connection.rollback();
      throw error;
    }
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  } finally {
    connection.release();
  }
};

// Hapus request (pelanggan hanya bisa hapus yang pending)
exports.deleteRequestBarang = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [existing] = await db.query('SELECT * FROM request_barang WHERE id_request_barang = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Request tidak ditemukan' });
    }

    // Pelanggan hanya bisa hapus request sendiri yang pending
    if (req.userRole === 'pelanggan') {
      const [pelanggan] = await db.query('SELECT id_pelanggan FROM pelanggan WHERE id_user = ?', [req.userId]);
      if (pelanggan.length === 0 || existing[0].pelanggan_id !== pelanggan[0].id_pelanggan) {
        return res.status(403).json({ message: 'Akses ditolak' });
      }
      
      if (existing[0].status !== 'pending' && existing[0].status !== 'draft') {
        return res.status(400).json({ message: 'Request yang sudah diproses tidak bisa dihapus' });
      }
    }
    
    await db.query('DELETE FROM request_barang WHERE id_request_barang = ?', [id]);
    res.json({ message: 'Request barang berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

// Admin lihat statistik request
exports.getStatistikRequest = async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Hanya admin yang bisa lihat statistik' });
    }

    const [stats] = await db.query(`
      SELECT 
        COUNT(*) as total_request,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'proses' THEN 1 ELSE 0 END) as proses,
        SUM(CASE WHEN status = 'dibatalkan' THEN 1 ELSE 0 END) as dibatalkan,
        SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) as selesai
      FROM request_barang
    `);

    const [requestTerbaru] = await db.query(`
      SELECT rb.*, p.nama as pelanggan_nama, p.nama_toko
      FROM request_barang rb
      JOIN pelanggan p ON rb.pelanggan_id = p.id_pelanggan
      WHERE rb.status = 'pending'
      ORDER BY rb.created_at DESC
      LIMIT 5
    `);
    
    // Load items untuk setiap request
    for (let request of requestTerbaru) {
      const [items] = await db.query(`
        SELECT rbi.*, b.nama as nama_barang, b.harga as barang_harga, b.foto
        FROM request_barang_items rbi
        JOIN barang b ON rbi.id_barang = b.id_barang
        WHERE rbi.id_request_barang = ?
      `, [request.id_request_barang]);
      request.items = items;
    }

    res.json({
      statistik: stats[0],
      request_terbaru: requestTerbaru
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};