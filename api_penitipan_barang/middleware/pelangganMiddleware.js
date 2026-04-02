const db = require('../config/database');

// Middleware untuk memastikan pelanggan hanya akses data warung mereka
const pelangganMiddleware = async (req, res, next) => {
  try {
    if (req.userRole !== 'pelanggan') {
      return next(); // Bukan pelanggan, lanjut ke middleware lain
    }

    // Ambil data pelanggan berdasarkan user_id
    const [pelanggan] = await db.query('SELECT id_pelanggan FROM pelanggan WHERE id_user = ?', [req.userId]);
    
    if (pelanggan.length === 0) {
      return res.status(403).json({ message: 'Profil pelanggan tidak ditemukan' });
    }

    // Simpan pelanggan_id untuk validasi akses
    req.pelangganId = pelanggan[0].id_pelanggan;
    next();
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};

// Middleware untuk validasi akses warung
const validateWarungAccess = (req, res, next) => {
  if (req.userRole === 'pelanggan') {
    const pelangganId = req.params.pelangganId || req.params.id;
    
    if (parseInt(pelangganId) !== req.pelangganId) {
      return res.status(403).json({ message: 'Akses ditolak. Anda hanya bisa mengakses data Anda sendiri.' });
    }
  }
  next();
};

module.exports = { pelangganMiddleware, validateWarungAccess };