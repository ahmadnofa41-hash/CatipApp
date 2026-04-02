const db = require('../config/database');

/**
 * Export laporan untuk pemasok
 * Endpoint: GET /api/pemasok/laporan/download/:type
 */
exports.downloadLaporan = async (req, res) => {
  try {
    const { type } = req.params;
    const { startDate, endDate, status, periode = 'all' } = req.query;
    
    // Validasi role pemasok
    if (req.userRole !== 'pemasok') {
      return res.status(403).json({ message: 'Hanya pemasok yang bisa mengakses laporan ini' });
    }
    
    // Ambil data pemasok
    const [pemasok] = await db.query(
      'SELECT id_penitip, nama FROM penitip WHERE id_user = ?',
      [req.userId]
    );
    
    if (pemasok.length === 0) {
      return res.status(404).json({ message: 'Profil pemasok tidak ditemukan' });
    }
    
    const pemasokId = pemasok[0].id_penitip;
    const pemasokNama = pemasok[0].nama;
    
    let reportData = {};
    const currentDate = new Date().toISOString().split('T')[0];
    
    // Build date filter
    let dateFilter = '';
    let dateParams = [];
    if (startDate && endDate) {
      dateFilter = ' AND DATE(created_at) BETWEEN ? AND ?';
      dateParams = [startDate, endDate];
    } else if (startDate) {
      dateFilter = ' AND DATE(created_at) >= ?';
      dateParams = [startDate];
    } else if (endDate) {
      dateFilter = ' AND DATE(created_at) <= ?';
      dateParams = [endDate];
    }
    
    // Generate laporan berdasarkan type
    switch (type) {
      case 'transaksi':
        reportData = await generateLaporanTransaksi(pemasokId, pemasokNama, currentDate, dateFilter, dateParams, status);
        break;
        
      case 'request-barang':
        reportData = await generateLaporanRequestBarang(pemasokId, pemasokNama, currentDate, dateFilter, dateParams, status);
        break;
        
      case 'pengantaran':
        reportData = await generateLaporanPengantaran(pemasokId, pemasokNama, currentDate, dateFilter, dateParams, status);
        break;
        
      case 'pendapatan':
        reportData = await generateLaporanPendapatan(pemasokId, pemasokNama, currentDate, dateFilter, dateParams, periode);
        break;
        
      default:
        return res.status(400).json({ 
          message: 'Tipe laporan tidak valid. Pilihan: transaksi, request-barang, pengantaran, pendapatan' 
        });
    }
    
    // Set headers untuk download file
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="laporan_${type}_${pemasokNama.replace(/\s+/g, '_')}_${currentDate}.json"`);
    
    res.json(reportData);
    
  } catch (error) {
    console.error('Error generating pemasok report:', error);
    res.status(500).json({ message: 'Gagal membuat laporan', error: error.message });
  }
};

/**
 * Generate laporan transaksi pemasok
 */
async function generateLaporanTransaksi(pemasokId, pemasokNama, currentDate, dateFilter, dateParams, status) {
  let statusFilter = '';
  let statusParams = [];
  
  if (status) {
    statusFilter = ' AND t.status = ?';
    statusParams = [status];
  }
  
  const [transaksi] = await db.query(`
    SELECT 
      t.*,
      p.nama as pelanggan_nama,
      p.nama_toko,
      p.alamat_toko,
      COUNT(DISTINCT ti.id_barang) as jumlah_jenis_barang,
      SUM(ti.jumlah_dibutuhkan) as total_qty
    FROM transaksi t
    LEFT JOIN pelanggan p ON t.pelanggan_id = p.id_pelanggan
    LEFT JOIN transaksi_items ti ON t.id_transaksi = ti.id_transaksi
    WHERE t.pemasok_id = ?${dateFilter}${statusFilter}
    GROUP BY t.id_transaksi
    ORDER BY t.created_at DESC
  `, [pemasokId, ...dateParams, ...statusParams]);
  
  // Ambil detail items untuk setiap transaksi
  for (let trans of transaksi) {
    const [items] = await db.query(`
      SELECT ti.*, b.nama as barang_nama, b.kategori
      FROM transaksi_items ti
      LEFT JOIN barang b ON ti.id_barang = b.id_barang
      WHERE ti.id_transaksi = ?
    `, [trans.id_transaksi]);
    trans.items = items;
  }
  
  // Hitung statistik
  const totalTransaksi = transaksi.length;
  const totalNominal = transaksi.reduce((sum, t) => sum + (parseFloat(t.nominal) || 0), 0);
  const transaksiLunas = transaksi.filter(t => t.status === 'paid').length;
  const transaksiBelumLunas = transaksi.filter(t => t.status === 'unpaid').length;
  const transaksiDraft = transaksi.filter(t => t.status === 'draft').length;
  
  return {
    title: `Laporan Transaksi - ${pemasokNama}`,
    pemasok: pemasokNama,
    date: currentDate,
    periode: dateParams.length > 0 ? `${dateParams[0]} s/d ${dateParams[dateParams.length-1] || 'sekarang'}` : 'Semua periode',
    summary: {
      totalTransaksi,
      totalNominal,
      transaksiLunas,
      transaksiBelumLunas,
      transaksiDraft,
      rataRataNominal: totalTransaksi > 0 ? (totalNominal / totalTransaksi) : 0
    },
    data: { transaksi }
  };
}

/**
 * Generate laporan request barang untuk pemasok
 */
async function generateLaporanRequestBarang(pemasokId, pemasokNama, currentDate, dateFilter, dateParams, status) {
  let statusFilter = '';
  let statusParams = [];
  
  if (status) {
    statusFilter = ' AND rb.status = ?';
    statusParams = [status];
  }
  
  const [requests] = await db.query(`
    SELECT 
      rb.*,
      p.nama as pelanggan_nama,
      p.nama_toko,
      p.alamat_toko
    FROM request_barang rb
    JOIN pelanggan p ON rb.pelanggan_id = p.id_pelanggan
    WHERE p.id_penitip = ?${dateFilter}${statusFilter}
    ORDER BY rb.created_at DESC
  `, [pemasokId, ...dateParams, ...statusParams]);
  
  // Ambil items untuk setiap request
  for (let request of requests) {
    const [items] = await db.query(`
      SELECT rbi.*, b.nama as nama_barang, b.harga as barang_harga, b.stok as barang_stok
      FROM request_barang_items rbi
      JOIN barang b ON rbi.id_barang = b.id_barang
      WHERE rbi.id_request_barang = ?
    `, [request.id_request_barang]);
    
    request.items = items;
    request.total_nominal = items.reduce((sum, item) => {
      const harga = item.harga_estimasi || item.barang_harga || 0;
      const qty = item.jumlah_dibutuhkan || 0;
      return sum + (harga * qty);
    }, 0);
  }
  
  // Hitung statistik
  const totalRequest = requests.length;
  const pending = requests.filter(r => r.status === 'pending').length;
  const proses = requests.filter(r => r.status === 'proses').length;
  const selesai = requests.filter(r => r.status === 'selesai').length;
  const dibatalkan = requests.filter(r => r.status === 'dibatalkan').length;
  const draft = requests.filter(r => r.status === 'draft').length;
  
  return {
    title: `Laporan Request Barang - ${pemasokNama}`,
    pemasok: pemasokNama,
    date: currentDate,
    periode: dateParams.length > 0 ? `${dateParams[0]} s/d ${dateParams[dateParams.length-1] || 'sekarang'}` : 'Semua periode',
    summary: {
      totalRequest,
      pending,
      proses,
      selesai,
      dibatalkan,
      draft
    },
    data: { requests }
  };
}

/**
 * Generate laporan pengantaran pemasok
 */
async function generateLaporanPengantaran(pemasokId, pemasokNama, currentDate, dateFilter, dateParams, status) {
  let statusFilter = '';
  let statusParams = [];
  
  if (status) {
    statusFilter = ' AND t.status_pengantaran = ?';
    statusParams = [status];
  }
  
  const [pengantaran] = await db.query(`
    SELECT 
      t.id_transaksi,
      t.nominal,
      t.tgl_transaksi,
      t.status,
      t.status_pengantaran,
      t.bukti_pengantaran,
      t.catatan_pengantaran,
      t.latitude_pengantaran,
      t.longitude_pengantaran,
      t.created_at,
      t.updated_at,
      p.nama as pelanggan_nama,
      p.nama_toko,
      p.alamat_toko,
      p.toko_latitude,
      p.toko_longtitude as toko_longitude
    FROM transaksi t
    LEFT JOIN pelanggan p ON t.pelanggan_id = p.id_pelanggan
    WHERE t.pemasok_id = ?${dateFilter}${statusFilter}
    ORDER BY t.updated_at DESC
  `, [pemasokId, ...dateParams, ...statusParams]);
  
  // Hitung statistik
  const totalPengantaran = pengantaran.length;
  const belumDiantar = pengantaran.filter(p => p.status_pengantaran === 'belum_diantar').length;
  const dalamPerjalanan = pengantaran.filter(p => p.status_pengantaran === 'dalam_perjalanan').length;
  const selesai = pengantaran.filter(p => p.status_pengantaran === 'selesai').length;
  
  return {
    title: `Laporan Pengantaran - ${pemasokNama}`,
    pemasok: pemasokNama,
    date: currentDate,
    periode: dateParams.length > 0 ? `${dateParams[0]} s/d ${dateParams[dateParams.length-1] || 'sekarang'}` : 'Semua periode',
    summary: {
      totalPengantaran,
      belumDiantar,
      dalamPerjalanan,
      selesai,
      persentaseSelesai: totalPengantaran > 0 ? ((selesai / totalPengantaran) * 100).toFixed(2) : 0
    },
    data: { pengantaran }
  };
}

/**
 * Generate laporan pendapatan pemasok
 */
async function generateLaporanPendapatan(pemasokId, pemasokNama, currentDate, dateFilter, dateParams, periode) {
  // Query pendapatan berdasarkan transaksi yang sudah paid
  const [pendapatan] = await db.query(`
    SELECT 
      t.id_transaksi,
      t.nominal,
      t.tgl_transaksi,
      t.status,
      t.created_at,
      p.nama as pelanggan_nama,
      p.nama_toko,
      DATE(t.tgl_transaksi) as tanggal,
      YEAR(t.tgl_transaksi) as tahun,
      MONTH(t.tgl_transaksi) as bulan,
      WEEK(t.tgl_transaksi) as minggu
    FROM transaksi t
    LEFT JOIN pelanggan p ON t.pelanggan_id = p.id_pelanggan
    WHERE t.pemasok_id = ? AND t.status = 'paid'${dateFilter}
    ORDER BY t.tgl_transaksi DESC
  `, [pemasokId, ...dateParams]);
  
  // Hitung total pendapatan
  const totalPendapatan = pendapatan.reduce((sum, t) => sum + (parseFloat(t.nominal) || 0), 0);
  const totalTransaksi = pendapatan.length;
  
  // Group by periode
  let groupedData = {};
  if (periode === 'harian') {
    groupedData = groupByPeriode(pendapatan, 'tanggal');
  } else if (periode === 'mingguan') {
    groupedData = groupByPeriode(pendapatan, 'minggu');
  } else if (periode === 'bulanan') {
    groupedData = groupByPeriode(pendapatan, 'bulan');
  }
  
  return {
    title: `Laporan Pendapatan - ${pemasokNama}`,
    pemasok: pemasokNama,
    date: currentDate,
    periode: dateParams.length > 0 ? `${dateParams[0]} s/d ${dateParams[dateParams.length-1] || 'sekarang'}` : 'Semua periode',
    summary: {
      totalPendapatan,
      totalTransaksi,
      rataRataPendapatan: totalTransaksi > 0 ? (totalPendapatan / totalTransaksi) : 0,
      pendapatanTertinggi: pendapatan.length > 0 ? Math.max(...pendapatan.map(p => parseFloat(p.nominal) || 0)) : 0,
      pendapatanTerendah: pendapatan.length > 0 ? Math.min(...pendapatan.map(p => parseFloat(p.nominal) || 0)) : 0
    },
    groupedData,
    data: { pendapatan }
  };
}

/**
 * Helper function untuk group data by periode
 */
function groupByPeriode(data, field) {
  return data.reduce((acc, item) => {
    const key = item[field];
    if (!acc[key]) {
      acc[key] = {
        periode: key,
        totalNominal: 0,
        jumlahTransaksi: 0,
        transaksi: []
      };
    }
    acc[key].totalNominal += parseFloat(item.nominal) || 0;
    acc[key].jumlahTransaksi += 1;
    acc[key].transaksi.push(item);
    return acc;
  }, {});
}