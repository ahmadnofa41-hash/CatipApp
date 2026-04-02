const db = require('../config/database');
const bcrypt = require('bcrypt');

// Helper function untuk normalisasi nomor telepon
const normalizePhoneNumber = (phone) => {
  if (!phone) return phone;
  
  // Hapus semua karakter non-digit
  let cleaned = phone.replace(/\D/g, '');
  
  // Jika dimulai dengan 62, ganti dengan 0
  if (cleaned.startsWith('62')) {
    cleaned = '0' + cleaned.substring(2);
  }
  
  // Pastikan dimulai dengan 0
  if (!cleaned.startsWith('0')) {
    cleaned = '0' + cleaned;
  }
  
  return cleaned;
};

exports.createPelanggan = async (req, res) => {
  try {
    const { user_id, nama, tgl_lahir, jenis_kelamin, alamat, latitude, longitude } = req.body;
    
    // Validasi bahwa user_id adalah pelanggan
    const [user] = await db.query('SELECT role FROM user WHERE id_user = ?', [user_id]);
    if (user.length === 0 || user[0].role !== 'pelanggan') {
      return res.status(400).json({ message: 'User harus memiliki role pelanggan' });
    }
    
    const [existing] = await db.query('SELECT id_pelanggan FROM pelanggan WHERE id_user = ?', [user_id]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'User sudah memiliki profil pelanggan' });
    }

    const [result] = await db.query(
      'INSERT INTO pelanggan (id_user, nama, tgl_lahir, jenis_kelamin, alamat, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [user_id, nama, tgl_lahir, jenis_kelamin, alamat, latitude || null, longitude || null]
    );
    
    res.status(201).json({ message: 'Profil pelanggan berhasil dibuat', pelangganId: result.insertId });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.createPelangganWithUser = async (req, res) => {
  try {
    console.log('📳 === PELANGGAN REQUEST DEBUG ===');
    console.log('📳 Content-Type:', req.headers['content-type']);
    console.log('📳 Body:', req.body);
    console.log('📳 nama_toko:', `'${req.body.nama_toko}' (${typeof req.body.nama_toko})`);
    console.log('📳 alamat_toko:', `'${req.body.alamat_toko}' (${typeof req.body.alamat_toko})`);
    console.log('📳 Body keys:', Object.keys(req.body || {}));
    console.log('📳 Body values:', Object.values(req.body || {}));
    
    const { no_telpon, email, password, nama, jenis_kelamin, alamat, tgl_lahir, nama_toko, alamat_toko, latitude, longitude, toko_latitude, toko_longtitude, pemasok_id } = req.body;
    
    // Normalisasi nomor telepon
    const normalizedPhone = normalizePhoneNumber(no_telpon);
    
    // Validasi input dengan pesan spesifik
    const missingFields = [];
    if (!no_telpon || no_telpon.trim() === '') missingFields.push('no_telpon');
    if (!email || email.trim() === '') missingFields.push('email');
    if (!password || password.trim() === '') missingFields.push('password');
    if (!nama || nama.trim() === '') missingFields.push('nama');
    if (!jenis_kelamin || !['laki_laki', 'perempuan'].includes(jenis_kelamin)) missingFields.push('jenis_kelamin');
    if (!alamat || alamat.trim() === '') missingFields.push('alamat');
    if (!tgl_lahir || tgl_lahir.trim() === '') missingFields.push('tgl_lahir');
    if (!pemasok_id) missingFields.push('pemasok_id');
    
    if (missingFields.length > 0) {
      console.log('❌ Missing fields:', missingFields);
      console.log('❌ Field values:', { no_telpon, email, password: '***', nama, jenis_kelamin, alamat, tgl_lahir });
      return res.status(400).json({ 
        message: `Field berikut wajib diisi: ${missingFields.join(', ')}`,
        missingFields 
      });
    }
    
    // Cek apakah nomor telepon sudah terdaftar
    const [existingPhone] = await db.query('SELECT id_user FROM user WHERE no_telpon = ?', [normalizedPhone]);
    if (existingPhone.length > 0) {
      return res.status(400).json({ message: 'Nomor telepon sudah terdaftar' });
    }
    
    // Cek apakah email sudah terdaftar
    const [existingEmail] = await db.query('SELECT id_user FROM user WHERE email = ?', [email]);
    if (existingEmail.length > 0) {
      return res.status(400).json({ message: 'Email sudah terdaftar' });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Mulai transaksi
    await db.query('START TRANSACTION');
    
    try {
      // Buat user baru
      const [userResult] = await db.query(
        'INSERT INTO user (no_telpon, email, password, role) VALUES (?, ?, ?, ?)',
        [normalizedPhone, email, hashedPassword, 'pelanggan']
      );
      
      const userId = userResult.insertId;
      
      // Buat profil pelanggan
      const [pelangganResult] = await db.query(
        'INSERT INTO pelanggan (id_user, nama, tgl_lahir, jenis_kelamin, alamat, nama_toko, alamat_toko, latitude, longitude, toko_latitude, toko_longtitude, id_penitip) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [userId, nama, tgl_lahir, jenis_kelamin, alamat, nama_toko || null, alamat_toko || null, latitude || null, longitude || null, toko_latitude || null, toko_longtitude || null, pemasok_id]
      );
      
      // Commit transaksi
      await db.query('COMMIT');
      
      res.status(201).json({ 
        message: 'User dan profil pelanggan berhasil dibuat', 
        userId: userId,
        pelangganId: pelangganResult.insertId 
      });
    } catch (error) {
      // Rollback jika ada error
      await db.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.log('❌ Database error:', error.message);
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.getAllPelanggan = async (req, res) => {
  try {
    // Admin bisa lihat semua, pelanggan hanya lihat diri sendiri, pemasok lihat pelanggan mereka
    if (req.userRole === 'pelanggan') {
      const [pelanggan] = await db.query(`
        SELECT p.*, u.no_telpon, u.email, pt.nama as pemasok_nama
        FROM pelanggan p 
        JOIN user u ON p.id_user = u.id_user 
        LEFT JOIN penitip pt ON p.id_penitip = pt.id_penitip
        WHERE p.id_user = ?
      `, [req.userId]);
      return res.json(pelanggan);
    }
    
    // Pemasok hanya bisa lihat pelanggan mereka
    if (req.userRole === 'pemasok') {
      // Get pemasok ID first
      const [pemasok] = await db.query('SELECT id_penitip FROM penitip WHERE id_user = ?', [req.userId]);
      if (pemasok.length === 0) {
        return res.json([]);
      }
      
      console.log('🔍 Pemasok ID:', pemasok[0].id_penitip);
      
      const [pelanggan] = await db.query(`
        SELECT p.*, u.no_telpon, u.email, pt.nama as pemasok_nama
        FROM pelanggan p 
        JOIN user u ON p.id_user = u.id_user 
        LEFT JOIN penitip pt ON p.id_penitip = pt.id_penitip
        WHERE p.id_penitip = ?
        ORDER BY p.id_pelanggan DESC
      `, [pemasok[0].id_penitip]);
      
      console.log('🔍 Found pelanggan for pemasok:', pelanggan.length);
      pelanggan.forEach(p => {
        console.log('🔍 Pelanggan:', p.nama, 'Toko:', p.nama_toko, 'id_penitip:', p.id_penitip, 'Koordinat toko:', p.toko_latitude, p.toko_longtitude);
      });
      
      return res.json(pelanggan);
    }
    
    // Admin mendapatkan semua pelanggan dengan data user dan pemasok
    const [pelanggan] = await db.query(`
      SELECT p.*, u.no_telpon, u.email, pt.nama as pemasok_nama
      FROM pelanggan p 
      JOIN user u ON p.id_user = u.id_user
      LEFT JOIN penitip pt ON p.id_penitip = pt.id_penitip
      ORDER BY p.id_pelanggan DESC
    `);
    
    console.log('🔍 Admin - Total pelanggan found:', pelanggan.length);
    pelanggan.forEach(p => {
      console.log('🔍 Admin - Pelanggan:', p.nama, 'Toko:', p.nama_toko, 'id_penitip:', p.id_penitip, 'Koordinat toko:', p.toko_latitude, p.toko_longtitude);
    });
    
    res.json(pelanggan);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.getPelangganByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Pelanggan hanya bisa lihat profil sendiri
    if (req.userRole === 'pelanggan' && parseInt(userId) !== req.userId) {
      return res.status(403).json({ message: 'Akses ditolak' });
    }
    
    // Pemasok hanya bisa lihat pelanggan yang ditugaskan ke mereka
    if (req.userRole === 'pemasok') {
      // Get pemasok ID first
      const [pemasok] = await db.query('SELECT id_penitip FROM penitip WHERE id_user = ?', [req.userId]);
      if (pemasok.length === 0) {
        return res.status(404).json({ message: 'Profil pemasok tidak ditemukan' });
      }
      
      // Check if the requested pelanggan belongs to this pemasok
      const [pelangganCheck] = await db.query(`
        SELECT p.id_pelanggan FROM pelanggan p 
        WHERE p.id_user = ? AND p.id_penitip = ?
      `, [userId, pemasok[0].id_penitip]);
      
      if (pelangganCheck.length === 0) {
        return res.status(404).json({ message: 'Data tidak ditemukan' });
      }
    }
    
    const [pelanggan] = await db.query(`
      SELECT p.*, u.no_telpon, u.email, pt.nama as pemasok_nama
      FROM pelanggan p 
      JOIN user u ON p.id_user = u.id_user
      LEFT JOIN penitip pt ON p.id_penitip = pt.id_penitip
      WHERE p.id_user = ?
    `, [userId]);
    
    if (pelanggan.length === 0) {
      return res.status(404).json({ message: 'Data tidak ditemukan' });
    }
    
    res.json(pelanggan[0]);
  } catch (error) {
    console.error('Error in getPelangganByUserId:', error);
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.updatePelanggan = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, tgl_lahir, jenis_kelamin, alamat, nama_toko, alamat_toko, status, latitude, longitude, toko_latitude, toko_longtitude, email, no_telpon, password, pemasok_id } = req.body;
    
    // Pelanggan hanya bisa update profil sendiri
    if (req.userRole === 'pelanggan') {
      const [pelanggan] = await db.query('SELECT id_user FROM pelanggan WHERE id_pelanggan = ?', [id]);
      if (pelanggan.length === 0 || pelanggan[0].id_user !== req.userId) {
        return res.status(403).json({ message: 'Akses ditolak' });
      }
    }
    
    // Get user_id untuk update tabel user
    const [pelangganData] = await db.query('SELECT id_user FROM pelanggan WHERE id_pelanggan = ?', [id]);
    if (pelangganData.length === 0) {
      return res.status(404).json({ message: 'Pelanggan tidak ditemukan' });
    }
    
    const userId = pelangganData[0].id_user;
    
    // Start transaction
    await db.query('START TRANSACTION');
    
    try {
      // Update tabel pelanggan
      await db.query(
        'UPDATE pelanggan SET nama = ?, tgl_lahir = ?, jenis_kelamin = ?, alamat = ?, nama_toko = ?, alamat_toko = ?, status = ?, latitude = ?, longitude = ?, toko_latitude = ?, toko_longtitude = ?, id_penitip = ? WHERE id_pelanggan = ?',
        [nama, tgl_lahir, jenis_kelamin, alamat, nama_toko || null, alamat_toko || null, status, latitude, longitude, toko_latitude || null, toko_longtitude || null, pemasok_id, id]
      );
      
      // Update tabel user jika ada perubahan
      let updateUserQuery = 'UPDATE user SET';
      let updateParams = [];
      let updateFields = [];
      
      if (email) {
        updateFields.push(' email = ?');
        updateParams.push(email);
      }
      
      if (no_telpon) {
        updateFields.push(' no_telpon = ?');
        updateParams.push(normalizePhoneNumber(no_telpon));
      }
      
      if (password && password.trim() !== '') {
        const hashedPassword = await bcrypt.hash(password, 10);
        updateFields.push(' password = ?');
        updateParams.push(hashedPassword);
      }
      
      if (updateFields.length > 0) {
        updateUserQuery += updateFields.join(',') + ' WHERE id_user = ?';
        updateParams.push(userId);
        await db.query(updateUserQuery, updateParams);
      }
      
      // Commit transaction
      await db.query('COMMIT');
      
      res.json({ message: 'Profil pelanggan berhasil diupdate' });
    } catch (error) {
      // Rollback on error
      await db.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.updatePelangganByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const { nama, tgl_lahir, jenis_kelamin, alamat, nama_toko, alamat_toko, status, latitude, longitude, toko_latitude, toko_longtitude, email, no_telpon, password, pemasok_id } = req.body;
    
    console.log('🔍 === UPDATE PELANGGAN DEBUG ===');
    console.log('🔍 userId:', userId);
    console.log('🔍 req.body:', req.body);
    console.log('🔍 nama:', `'${nama}' (${typeof nama})`);
    console.log('🔍 nama.trim():', nama ? `'${nama.trim()}' (${nama.trim().length})` : 'undefined');
    
    // Validasi input
    if (!nama || nama.trim() === '') {
      console.log('❌ Nama validation failed:', { nama, trimmed: nama ? nama.trim() : 'undefined' });
      return res.status(400).json({ message: 'Nama harus diisi' });
    }
    if (!jenis_kelamin || !['laki_laki', 'perempuan'].includes(jenis_kelamin)) {
      return res.status(400).json({ message: 'Jenis kelamin harus dipilih' });
    }
    if (!alamat || alamat.trim() === '') {
      return res.status(400).json({ message: 'Alamat harus diisi' });
    }
    if (!tgl_lahir || tgl_lahir.trim() === '') {
      return res.status(400).json({ message: 'Tanggal lahir harus diisi' });
    }
    
    // Pelanggan hanya bisa update profil sendiri
    if (req.userRole === 'pelanggan' && parseInt(userId) !== req.userId) {
      return res.status(403).json({ message: 'Akses ditolak' });
    }
    
    // Cek apakah pelanggan ada
    const [pelangganData] = await db.query('SELECT id_pelanggan FROM pelanggan WHERE id_user = ?', [userId]);
    if (pelangganData.length === 0) {
      return res.status(404).json({ message: 'Pelanggan tidak ditemukan' });
    }
    
    const pelangganId = pelangganData[0].id_pelanggan;
    
    // Start transaction
    await db.query('START TRANSACTION');
    
    try {
      // Update tabel pelanggan
      await db.query(
        'UPDATE pelanggan SET nama = ?, tgl_lahir = ?, jenis_kelamin = ?, alamat = ?, nama_toko = ?, alamat_toko = ?, status = ?, latitude = ?, longitude = ?, toko_latitude = ?, toko_longtitude = ?, id_penitip = ? WHERE id_user = ?',
        [nama.trim(), tgl_lahir, jenis_kelamin, alamat.trim(), nama_toko ? nama_toko.trim() : null, alamat_toko ? alamat_toko.trim() : null, status || 'aktif', latitude || null, longitude || null, toko_latitude || null, toko_longtitude || null, pemasok_id, userId]
      );
      
      // Update tabel user jika ada perubahan
      let updateUserQuery = 'UPDATE user SET';
      let updateParams = [];
      let updateFields = [];
      
      if (email && email.trim() !== '') {
        updateFields.push(' email = ?');
        updateParams.push(email.trim());
      }
      
      if (no_telpon && no_telpon.trim() !== '') {
        updateFields.push(' no_telpon = ?');
        updateParams.push(normalizePhoneNumber(no_telpon.trim()));
      }
      
      if (password && password.trim() !== '') {
        const hashedPassword = await bcrypt.hash(password, 10);
        updateFields.push(' password = ?');
        updateParams.push(hashedPassword);
      }
      
      if (updateFields.length > 0) {
        updateUserQuery += updateFields.join(',') + ' WHERE id_user = ?';
        updateParams.push(userId);
        await db.query(updateUserQuery, updateParams);
      }
      
      // Commit transaction
      await db.query('COMMIT');
      
      res.json({ message: 'Profil pelanggan berhasil diupdate' });
    } catch (error) {
      // Rollback on error
      await db.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.togglePelangganStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    // Hanya admin yang bisa toggle status
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Akses ditolak. Hanya admin yang bisa mengubah status.' });
    }
    
    await db.query('UPDATE pelanggan SET status = ? WHERE id_pelanggan = ?', [status, id]);
    
    res.json({ message: `Status pelanggan berhasil diubah menjadi ${status}` });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.deletePelanggan = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Hanya admin yang bisa hapus pelanggan
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Akses ditolak. Hanya admin yang bisa menghapus pelanggan.' });
    }
    
    await db.query('DELETE FROM pelanggan WHERE id_pelanggan = ?', [id]);
    
    res.json({ message: 'Profil pelanggan berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

// Endpoint khusus untuk pelanggan lihat dashboard
exports.getDashboardPelanggan = async (req, res) => {
  try {
    if (req.userRole !== 'pelanggan') {
      return res.status(403).json({ message: 'Endpoint khusus pelanggan' });
    }

    // Ambil data pelanggan
    const [pelanggan] = await db.query('SELECT * FROM pelanggan WHERE id_user = ?', [req.userId]);
    if (pelanggan.length === 0) {
      return res.status(404).json({ message: 'Profil pelanggan tidak ditemukan' });
    }

    const pelangganId = pelanggan[0].id_pelanggan;

    // Ambil penitipan aktif untuk pelanggan ini (jika ada tabel penitipan)
    let penitipan = [];
    try {
      const [penitipanResult] = await db.query(`
        SELECT p.*, pt.nama as penitip_nama, b.nama as barang_nama, b.harga
        FROM penitipan p 
        JOIN penitip pt ON p.penitip_id = pt.id 
        JOIN barang b ON p.barang_id = b.id
        WHERE p.pelanggan_id = ? AND p.status != 'selesai'
      `, [pelangganId]);
      penitipan = penitipanResult;
    } catch (error) {
      // Tabel penitipan mungkin belum ada
      penitipan = [];
    }

    // Ambil penjualan hari ini (jika ada tabel penjualan)
    let penjualanHariIni = { total_penjualan: 0, total_barang_terjual: 0 };
    try {
      const [penjualanResult] = await db.query(`
        SELECT COUNT(*) as total_penjualan, SUM(pj.jumlah_penjualan) as total_barang_terjual
        FROM penjualan pj
        JOIN penitipan p ON pj.penitipan_id = p.id
        WHERE p.pelanggan_id = ? AND DATE(pj.created_at) = CURDATE()
      `, [pelangganId]);
      penjualanHariIni = penjualanResult[0];
    } catch (error) {
      // Tabel penjualan/penitipan mungkin belum ada
    }

    // Ambil request barang pelanggan
    const [requestBarang] = await db.query(`
      SELECT * FROM request_barang 
      WHERE pelanggan_id = ? 
      ORDER BY created_at DESC 
      LIMIT 5
    `, [pelangganId]);

    // Statistik request barang pelanggan
    const [statsRequest] = await db.query(`
      SELECT 
        COUNT(*) as total_request,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'disetujui' THEN 1 ELSE 0 END) as disetujui,
        SUM(CASE WHEN status = 'ditolak' THEN 1 ELSE 0 END) as ditolak,
        SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) as selesai
      FROM request_barang 
      WHERE pelanggan_id = ?
    `, [pelangganId]);

    res.json({
      pelanggan: pelanggan[0],
      penitipan_aktif: penitipan,
      penjualan_hari_ini: penjualanHariIni,
      request_barang: {
        list: requestBarang,
        statistik: statsRequest[0]
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.updateLokasiPelanggan = async (req, res) => {
  try {
    const { id } = req.params;
    const { latitude, longitude } = req.body;
    
    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Latitude dan longitude harus diisi' });
    }
    
    await db.query(
      'UPDATE pelanggan SET latitude = ?, longitude = ? WHERE id_pelanggan = ?',
      [latitude, longitude, id]
    );
    
    res.json({ message: 'Lokasi pelanggan berhasil diupdate' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};