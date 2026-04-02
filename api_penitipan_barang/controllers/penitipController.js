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

exports.createPenitip = async (req, res) => {
  try {
    const { user_id, nama, jenis_kelamin, alamat, tgl_lahir } = req.body;
    
    // Validasi bahwa user_id adalah pemasok
    const [user] = await db.query('SELECT role FROM user WHERE id_user = ?', [user_id]);
    if (user.length === 0 || user[0].role !== 'pemasok') {
      return res.status(400).json({ message: 'User harus memiliki role pemasok' });
    }
    
    const [existing] = await db.query('SELECT id_penitip FROM penitip WHERE id_user = ?', [user_id]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'User sudah memiliki profil penitip' });
    }

    const [result] = await db.query(
      'INSERT INTO penitip (id_user, nama, jenis_kelamin, alamat, tgl_lahir) VALUES (?, ?, ?, ?, ?)',
      [user_id, nama, jenis_kelamin, alamat, tgl_lahir]
    );
    
    res.status(201).json({ message: 'Profil penitip berhasil dibuat', penitipId: result.insertId });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.createPenitipWithUser = async (req, res) => {
  try {
    console.log('📥 === REQUEST DEBUG ===');
    console.log('📥 Content-Type:', req.headers['content-type']);
    console.log('📥 Body:', req.body);
    
    const { no_telpon, email, password, nama, jenis_kelamin, alamat, tgl_lahir, latitude, longitude } = req.body;
    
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
        [normalizedPhone, email, hashedPassword, 'pemasok']
      );
      
      const userId = userResult.insertId;
      
      // Buat profil penitip
      const [penitipResult] = await db.query(
        'INSERT INTO penitip (id_user, nama, jenis_kelamin, alamat, tgl_lahir, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [userId, nama, jenis_kelamin, alamat, tgl_lahir, latitude || null, longitude || null]
      );
      
      // Commit transaksi
      await db.query('COMMIT');
      
      res.status(201).json({ 
        message: 'User dan profil pemasok berhasil dibuat', 
        userId: userId,
        penitipId: penitipResult.insertId 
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

exports.getAllPenitip = async (req, res) => {
  try {
    // Admin mendapatkan semua penitip dengan data user
    const [penitip] = await db.query(`
      SELECT p.*, u.no_telpon, u.email 
      FROM penitip p 
      JOIN user u ON p.id_user = u.id_user 
      WHERE u.role = 'pemasok'
      ORDER BY p.id_penitip DESC
    `);
    res.json(penitip);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.getPenitipByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Pelanggan bisa melihat data pemasok mereka
    if (req.userRole === 'pelanggan') {
      // Get pelanggan data first
      const [pelanggan] = await db.query('SELECT id_penitip FROM pelanggan WHERE id_user = ?', [req.userId]);
      if (pelanggan.length === 0) {
        return res.status(404).json({ message: 'Profil pelanggan tidak ditemukan' });
      }
      
      // Get pemasok data by pemasok_id
      const [penitip] = await db.query(`
        SELECT p.*, u.no_telpon, u.email 
        FROM penitip p 
        JOIN user u ON p.id_user = u.id_user 
        WHERE p.id_penitip = ? AND u.role = 'pemasok'
      `, [pelanggan[0].id_penitip]);
      
      if (penitip.length === 0) {
        return res.status(404).json({ message: 'Data tidak ditemukan' });
      }
      
      return res.json(penitip[0]);
    }
    
    // Pemasok dan admin akses normal
    const [penitip] = await db.query(`
      SELECT p.*, u.no_telpon, u.email 
      FROM penitip p 
      JOIN user u ON p.id_user = u.id_user 
      WHERE p.id_user = ? AND u.role = 'pemasok'
    `, [userId]);
    
    if (penitip.length === 0) {
      return res.status(404).json({ message: 'Data tidak ditemukan' });
    }
    
    res.json(penitip[0]);
  } catch (error) {
    console.error('Error in getPenitipByUserId:', error);
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.getPenitipById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [penitip] = await db.query(`
      SELECT p.*, u.no_telpon, u.email 
      FROM penitip p 
      JOIN user u ON p.id_user = u.id_user 
      WHERE p.id_penitip = ? AND u.role = 'pemasok'
    `, [id]);
    
    if (penitip.length === 0) {
      return res.status(404).json({ message: 'Profil penitip tidak ditemukan' });
    }
    
    res.json(penitip[0]);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.updatePenitip = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, jenis_kelamin, alamat, tgl_lahir, status, latitude, longitude, email, no_telpon } = req.body;
    
    // Pemasok hanya bisa update profil sendiri
    if (req.userRole === 'pemasok') {
      const [penitip] = await db.query('SELECT id_user FROM penitip WHERE id_penitip = ?', [id]);
      if (penitip.length === 0 || penitip[0].id_user !== req.userId) {
        return res.status(403).json({ message: 'Akses ditolak' });
      }
    }
    
    // Get user_id untuk update tabel user
    const [penitipData] = await db.query('SELECT id_user FROM penitip WHERE id_penitip = ?', [id]);
    if (penitipData.length === 0) {
      return res.status(404).json({ message: 'Penitip tidak ditemukan' });
    }
    
    const userId = penitipData[0].id_user;
    
    // Start transaction
    await db.query('START TRANSACTION');
    
    try {
      // Update tabel penitip
      await db.query(
        'UPDATE penitip SET nama = ?, jenis_kelamin = ?, alamat = ?, tgl_lahir = ?, status = ?, latitude = ?, longitude = ? WHERE id_penitip = ?',
        [nama, jenis_kelamin, alamat, tgl_lahir, status, latitude || null, longitude || null, id]
      );
      
      // Update tabel user jika email atau no_telpon berubah
      if (email || no_telpon) {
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
        
        updateUserQuery += updateFields.join(',') + ' WHERE id_user = ?';
        updateParams.push(userId);
        
        await db.query(updateUserQuery, updateParams);
      }
      
      // Commit transaction
      await db.query('COMMIT');
      
      res.json({ message: 'Profil penitip berhasil diupdate' });
    } catch (error) {
      // Rollback on error
      await db.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.togglePemasokStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    // Hanya admin yang bisa toggle status
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Akses ditolak. Hanya admin yang bisa mengubah status.' });
    }
    
    await db.query('UPDATE penitip SET status = ? WHERE id_penitip = ?', [status, id]);
    
    res.json({ message: `Status pemasok berhasil diubah menjadi ${status}` });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.updatePenitipByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const { nama, jenis_kelamin, alamat, tgl_lahir, status, latitude, longitude, email, no_telpon, password } = req.body;
    
    // Validasi input
    if (!nama || nama.trim() === '') {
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
    
    // Pemasok hanya bisa update profil sendiri
    if (req.userRole === 'pemasok' && req.userId !== parseInt(userId)) {
      return res.status(403).json({ message: 'Akses ditolak' });
    }
    
    // Cek apakah penitip dengan user_id tersebut ada
    const [penitipData] = await db.query('SELECT id_penitip FROM penitip WHERE id_user = ?', [userId]);
    if (penitipData.length === 0) {
      return res.status(404).json({ message: 'Penitip tidak ditemukan' });
    }
    
    const penitipId = penitipData[0].id_penitip;
    
    // Start transaction
    await db.query('START TRANSACTION');
    
    try {
      // Update tabel penitip
      await db.query(
        'UPDATE penitip SET nama = ?, jenis_kelamin = ?, alamat = ?, tgl_lahir = ?, status = ?, latitude = ?, longitude = ? WHERE id_user = ?',
        [nama.trim(), jenis_kelamin, alamat.trim(), tgl_lahir, status || 'aktif', latitude || null, longitude || null, userId]
      );
      
      // Update tabel user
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
      
      // Only update password if provided and not empty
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
      
      res.json({ message: 'Profil penitip berhasil diupdate' });
    } catch (error) {
      // Rollback on error
      await db.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.deletePenitip = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Hanya admin yang bisa hapus penitip
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Hanya admin yang bisa menghapus penitip' });
    }
    
    await db.query('DELETE FROM penitip WHERE id_penitip = ?', [id]);
    
    res.json({ message: 'Profil penitip berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

// Update lokasi pemasok (realtime tracking)
exports.updateLokasiPemasok = async (req, res) => {
  try {
    const { id } = req.params;
    const { latitude, longitude } = req.body;
    
    await db.query(
      'UPDATE penitip SET latitude = ?, longitude = ? WHERE id_penitip = ?',
      [latitude, longitude, id]
    );
    
    res.json({ message: 'Lokasi pemasok berhasil diupdate' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};
