const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const { sendOTPEmail } = require('../services/emailService');

// Admin creates user (pemasok atau pelanggan)
exports.createUser = async (req, res) => {
  try {
    const { no_telpon, password, role } = req.body;
    
    // Validasi role yang diizinkan untuk dibuat admin
    if (!['pemasok', 'pelanggan'].includes(role)) {
      return res.status(400).json({ message: 'Role harus pemasok atau pelanggan' });
    }
    
    const [existing] = await db.query('SELECT id_user FROM user WHERE no_telpon = ?', [no_telpon]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Nomor telepon sudah terdaftar' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query('INSERT INTO user (no_telpon, password, role) VALUES (?, ?, ?)', [no_telpon, hashedPassword, role]);
    
    res.status(201).json({ message: 'User berhasil dibuat', userId: result.insertId });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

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

exports.login = async (req, res) => {
  try {
    let { no_telpon, password } = req.body;
    
    // Normalisasi nomor telepon untuk login
    no_telpon = normalizePhoneNumber(no_telpon);
    
    console.log('🔍 LOGIN DEBUG:');
    console.log('📞 No telpon (normalized):', no_telpon);
    console.log('🔑 Password:', password);
    
    const [users] = await db.query('SELECT * FROM user WHERE no_telpon = ?', [no_telpon]);
    console.log('👤 Users found:', users.length);
    
    if (users.length === 0) {
      console.log('❌ User not found');
      return res.status(401).json({ message: 'Nomor telepon atau password salah' });
    }

    const user = users[0];
    console.log('👤 User data:', { id: user.id_user, no_telpon: user.no_telpon, role: user.role });
    
    const isValidPassword = await bcrypt.compare(password, user.password);
    console.log('✅ Password valid:', isValidPassword);
    
    if (!isValidPassword) {
      console.log('❌ Password mismatch');
      return res.status(401).json({ message: 'Nomor telepon atau password salah' });
    }

    const token = jwt.sign({ userId: user.id_user, role: user.role }, process.env.JWT_SECRET, { expiresIn: '3650d' });
    
    console.log('✅ Login successful');
    res.json({ message: 'Login berhasil', token, userId: user.id_user, role: user.role });
  } catch (error) {
    console.log('❌ Login error:', error.message);
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query('SELECT id_user, no_telpon, role, created_at FROM user WHERE role != "admin"');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const [users] = await db.query('SELECT id_user, no_telpon, role, created_at FROM user WHERE id_user = ? AND role != "admin"', [id]);
    if (users.length === 0) return res.status(404).json({ message: 'User tidak ditemukan' });
    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { no_telpon, role, password } = req.body;
    
    // Validasi role yang diizinkan untuk diupdate admin
    if (role && !['pemasok', 'pelanggan'].includes(role)) {
      return res.status(400).json({ message: 'Role harus pemasok atau pelanggan' });
    }
    
    let query = 'UPDATE user SET no_telpon = ?, role = ?';
    let params = [no_telpon, role];
    
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      query += ', password = ?';
      params.push(hashedPassword);
    }
    
    query += ' WHERE id_user = ? AND role != "admin"'; // Tidak bisa update admin
    params.push(id);
    
    await db.query(query, params);
    
    res.json({ message: 'User berhasil diupdate' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    // Tidak bisa hapus admin
    await db.query('DELETE FROM user WHERE id_user = ? AND role != "admin"', [id]);
    res.json({ message: 'User berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

// Send OTP untuk forgot password
exports.sendOTP = async (req, res) => {
  try {
    const { no_telpon, email } = req.body;
    
    // Cek apakah user ada (by phone atau email)
    let user;
    if (email) {
      const [users] = await db.query('SELECT id_user, no_telpon FROM user WHERE email = ?', [email]);
      if (users.length === 0) {
        return res.status(404).json({ message: 'Email tidak terdaftar' });
      }
      user = users[0];
    } else if (no_telpon) {
      const [users] = await db.query('SELECT id_user FROM user WHERE no_telpon = ?', [no_telpon]);
      if (users.length === 0) {
        return res.status(404).json({ message: 'Nomor telepon tidak terdaftar' });
      }
      user = users[0];
    } else {
      return res.status(400).json({ message: 'Email atau nomor telepon harus diisi' });
    }

    // Generate 6 digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 menit
    
    const identifier = email || no_telpon;
    
    // Simpan OTP ke database
    await db.query(
      'INSERT INTO otp_codes (identifier, otp, expires_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE otp = ?, expires_at = ?',
      [identifier, otp, expiresAt, otp, expiresAt]
    );
    
    if (email) {
      // Kirim OTP via email
      await sendOTPEmail(email, otp);
      res.json({ message: 'Kode OTP telah dikirim ke email Anda' });
    } else {
      // TODO: Kirim OTP via SMS/WhatsApp
      console.log(`📱 OTP untuk ${no_telpon}: ${otp}`);
      res.json({ 
        message: 'Kode OTP telah dikirim',
        // Untuk development, kirim OTP di response (HAPUS di production!)
        otp: process.env.NODE_ENV === 'development' ? otp : undefined
      });
    }
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

// Verify OTP
exports.verifyOTP = async (req, res) => {
  try {
    const { no_telpon, email, otp } = req.body;
    
    const identifier = email || no_telpon;
    
    const [otpRecords] = await db.query(
      'SELECT * FROM otp_codes WHERE identifier = ? AND otp = ? AND expires_at > NOW()',
      [identifier, otp]
    );
    
    if (otpRecords.length === 0) {
      return res.status(400).json({ message: 'Kode OTP salah atau sudah kadaluarsa' });
    }
    
    res.json({ message: 'OTP valid', verified: true });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

// Reset password dengan OTP - REMOVED (Admin will handle password reset)
exports.resetPasswordWithOTP = async (req, res) => {
  try {
    res.status(400).json({ 
      message: 'Password reset harus dilakukan oleh admin. Silakan hubungi admin melalui WhatsApp.' 
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

// Reset password - hanya untuk demo, password direset ke default
exports.resetPassword = async (req, res) => {
  try {
    const { no_telpon } = req.body;
    
    // Cek apakah user ada
    const [users] = await db.query('SELECT id_user, role FROM user WHERE no_telpon = ?', [no_telpon]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'Nomor telepon tidak ditemukan' });
    }

    // Password default untuk reset (dalam implementasi nyata, kirim via SMS/email)
    const defaultPassword = '123456';
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    
    await db.query('UPDATE user SET password = ? WHERE no_telpon = ?', [hashedPassword, no_telpon]);
    
    res.json({ 
      message: 'Password berhasil direset', 
      newPassword: defaultPassword,
      note: 'Silakan login dengan password baru dan segera ganti password Anda'
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};