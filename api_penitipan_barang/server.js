const express = require('express');
const cors = require('cors');
require('dotenv').config();

const userRoutes = require('./routes/userRoutes');
const penitipRoutes = require('./routes/penitipRoutes');
const ownerWarungRoutes = require('./routes/ownerWarungRoutes');
const warungRoutes = require('./routes/warungRoutes');
const barangRoutes = require('./routes/barangRoutes');
const pelangganRoutes = require('./routes/pelangganRoutes');
const penitipanRoutes = require('./routes/penitipanRoutes');
const penjualanRoutes = require('./routes/penjualanRoutes');
const transaksiRoutes = require('./routes/transaksiRoutes');
const transaksiItemsRoutes = require('./routes/transaksiItemsRoutes');
const requestBarangRoutes = require('./routes/requestBarangRoutes');
const profileRoutes = require('./routes/profile');
const adminRoutes = require('./routes/adminRoutes');
const locationRoutes = require('./routes/locationRoutes');
const mapTrackingRoutes = require('./routes/mapTrackingRoutes');
const debugRoutes = require('./routes/debugRoutes');

const app = express();

// CORS configuration
app.use(cors({
  origin: ['http://localhost:8081', 'http://localhost:3000', 'http://10.251.109.194:8081', 'http://localhost:5173', 'http://localhost:5174'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  credentials: true
}));

// Body parsing middleware - urutan penting!
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files untuk uploads
app.use('/uploads', express.static('uploads'));

// Middleware untuk menangani text/plain yang dikirim sebagai JSON
app.use((req, res, next) => {
  if (req.headers['content-type'] === 'text/plain;charset=UTF-8' && (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH')) {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        req.body = JSON.parse(body);
        console.log('🔧 Fixed text/plain to JSON:', req.body);
      } catch (e) {
        console.log('❌ Failed to parse text/plain as JSON:', e.message);
      }
      next();
    });
  } else {
    next();
  }
});

// Debug middleware untuk log request body
app.use((req, res, next) => {
  if (req.method === 'POST' && req.url.includes('/penitip/with-user')) {
    console.log('🔍 Middleware Debug - Request Body:', req.body);
    console.log('🔍 Middleware Debug - Content-Type:', req.headers['content-type']);
  }
  if (req.method === 'PUT' && req.url.includes('/pelanggan/user/')) {
    console.log('🔍 PUT Pelanggan Debug - Request Body:', req.body);
    console.log('🔍 PUT Pelanggan Debug - Content-Type:', req.headers['content-type']);
    console.log('🔍 PUT Pelanggan Debug - URL:', req.url);
  }
  if (req.method === 'PATCH' && req.url.includes('/request-barang')) {
    console.log('🔍 PATCH Request Barang Debug - Request Body:', req.body);
    console.log('🔍 PATCH Request Barang Debug - Content-Type:', req.headers['content-type']);
    console.log('🔍 PATCH Request Barang Debug - URL:', req.url);
  }
  if (req.method === 'POST' && req.url.includes('/bukti-pengantaran')) {
    console.log('📸 Upload Bukti Debug - URL:', req.url);
    console.log('📸 Upload Bukti Debug - Content-Type:', req.headers['content-type']);
    console.log('📸 Upload Bukti Debug - Body:', req.body);
    console.log('📸 Upload Bukti Debug - Files:', req.files);
  }
  next();
});

app.use('/api/users', userRoutes);
app.use('/api/penitip', penitipRoutes);
app.use('/api/owner-warung', ownerWarungRoutes);
app.use('/api/warung', warungRoutes);
app.use('/api/barang', barangRoutes);
app.use('/api/pelanggan', pelangganRoutes);
app.use('/api/penitipan', penitipanRoutes);
app.use('/api/penjualan', penjualanRoutes);
app.use('/api/transaksi', transaksiRoutes);
app.use('/api/transaksi-items', transaksiItemsRoutes);
app.use('/api/request-barang', requestBarangRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/map', mapTrackingRoutes);
app.use('/api/debug', debugRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'API Catip - Catat Titipan',
    version: '1.0.0',
    description: 'Backend API untuk aplikasi manajemen penitipan barang'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server berjalan di port ${PORT}`);
});