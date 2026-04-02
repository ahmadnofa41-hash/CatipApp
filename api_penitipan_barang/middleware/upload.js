const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Pastikan folder uploads ada
const barangUploadDir = path.join(__dirname, '../uploads/barang');
const pengantaranUploadDir = path.join(__dirname, '../uploads/pengantaran');

if (!fs.existsSync(barangUploadDir)) {
  fs.mkdirSync(barangUploadDir, { recursive: true });
}

if (!fs.existsSync(pengantaranUploadDir)) {
  fs.mkdirSync(pengantaranUploadDir, { recursive: true });
}

// Konfigurasi storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Tentukan folder berdasarkan route
    if (req.route.path.includes('bukti-pengantaran')) {
      cb(null, pengantaranUploadDir);
    } else {
      cb(null, barangUploadDir);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const prefix = req.route.path.includes('bukti-pengantaran') ? 'pengantaran-' : 'barang-';
    cb(null, prefix + uniqueSuffix + ext);
  }
});

// Filter file (hanya gambar)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Hanya file gambar yang diperbolehkan (jpeg, jpg, png, gif, webp)'));
  }
};

// Konfigurasi multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: fileFilter
});

module.exports = upload;
