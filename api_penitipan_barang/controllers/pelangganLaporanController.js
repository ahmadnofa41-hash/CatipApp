const db = require('../config/database');

/**
 * Export laporan untuk pelanggan
 * Endpoint: GET /api/pelanggan/laporan/download/:type
 */
exports.downloadLaporan = async (req, res) => {
  try {
    const { type } = req.params;
    const { startDate, endDate, status, periode = 'all' } = req.query;
    
    // Validasi role pelanggan
    if (req.userRole !== 'pelanggan') {
      return res.status(403).json({ message: 'Hanya pelanggan yang bisa mengakses laporan ini' });
    }
    
    // Ambil data pelanggan
    const [pelanggan] = await db.query(
      'SELECT id_pelanggan, nama, nama_toko FROM pelanggan WHERE id_user = ?',
      [req.userId]
    );
    
    if (pelanggan.length === 0) {
      return res.status(404).json({ message: 'Profil pelanggan tidak ditemukan' });
    }
    
    const pelangganId = pelanggan[0].id_pelanggan;
    const pelangganNama = pelanggan[0].nama;
    const namaToko = pelanggan[0].nama_toko || 'Toko';
    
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
      case 'request-barang':
        reportData = await generateLaporanRequestBarang(pelangganId, pelangganNama, namaToko, currentDate, dateFilter, dateParams, status);
        break;
        
      case 'penjualan':
        reportData = await generateLaporanPenjualan(pelangganId, pelangganNama, namaToko, currentDate, dateFilter, dateParams, periode);
        break;
        
      case 'transaksi-masuk':
        reportData = await generateLaporanTransaksiMasuk(pelangganId, pelangganNama, namaToko, currentDate, dateFilter, dateParams, status);
        break;
        
      case 'stok-barang':
        reportData = await generateLaporanStokBarang(pelangganId, pelangganNama, namaToko, currentDate);
        break;
        
      case 'keuangan':
        reportData = await generateLaporanKeuangan(pelangganId, pelangganNama, namaToko, currentDate, dateFilter, dateParams, periode);
        break;
        
      default:
        return res.status(400).json({ 
          message: 'Tipe laporan tidak valid. Pilihan: request-barang, penjualan, transaksi-masuk, stok-barang, keuangan' 
        });
    }
    
    // Set headers untuk download file
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="laporan_${type}_${namaToko.replace(/\s+/g, '_')}_${currentDate}.json"`);
    
    res.json(reportData);
    
  } catch (error) {
    console.error('Error generating pelanggan report:', error);
    res.status(500).json({ message: 'Gagal membuat laporan', error: error.message });
  }
};

/**
 * Generate laporan request barang pelanggan
 */
async function generateLaporanRequestBarang(pelangganId, pelangganNama, namaToko, currentDate, dateFilter, dateParams, status) {
  let statusFilter = '';
  let statusParams = [];
  
  if (status) {
    statusFilter = ' AND rb.status = ?';
    statusParams = [status];
  }
  
  const [requests] = await db.query(`
    SELECT 
      rb.*,
      p.nama as pemasok_nama
    FROM request_barang rb
    LEFT JOIN pelanggan pel ON rb.pelanggan_id = pel.id_pelanggan
    LEFT JOIN penitip p ON pel.id_penitip = p.id_penitip
    WHERE rb.pelanggan_id = ?${dateFilter}${statusFilter}
    ORDER BY rb.created_at DESC
  `, [pelangganId, ...dateParams, ...statusParams]);
  
  // Ambil items untuk setiap request
  for (let request of requests) {
    const [items] = await db.query(`
      SELECT rbi.*, b.nama as nama_barang, b.harga as barang_harga, b.stok as barang_stok, b.kategori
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
  const totalNominal = requests.reduce((sum, r) => sum + (r.total_nominal || 0), 0);
  
  return {
    title: `Laporan Request Barang - ${namaToko}`,
    pelanggan: pelangganNama,
    toko: namaToko,
    date: currentDate,
    periode: dateParams.length > 0 ? `${dateParams[0]} s/d ${dateParams[dateParams.length-1] || 'sekarang'}` : 'Semua periode',
    summary: {
      totalRequest,
      pending,
      proses,
      selesai,
      dibatalkan,
      draft,
      totalNominal,
      rataRataNominal: totalRequest > 0 ? (totalNominal / totalRequest) : 0
    },
    data: { requests }
  };
}

/**
 * Generate laporan penjualan pelanggan
 */
async function generateLaporanPenjualan(pelangganId, pelangganNama, namaToko, currentDate, dateFilter, dateParams, periode) {
  // Query penjualan berdasarkan penitipan di warung pelanggan
  const [penjualan] = await db.query(`
    SELECT 
      pj.*,
      p.barang_id,
      p.penitip_id,
      b.nama as barang_nama,
      b.harga as barang_harga,
      b.kategori,
      pt.nama as pemasok_nama,
      (pj.jumlah_penjualan * b.harga) as total_nilai,
      DATE(pj.created_at) as tanggal,
      YEAR(pj.created_at) as tahun,
      MONTH(pj.created_at) as bulan,
      WEEK(pj.created_at) as minggu
    FROM penjualan pj
    JOIN penitipan p ON pj.penitipan_id = p.id
    JOIN barang b ON p.barang_id = b.id
    LEFT JOIN penitip pt ON p.penitip_id = pt.id_penitip
    WHERE p.pelanggan_id = ?${dateFilter.replace('created_at', 'pj.created_at')}
    ORDER BY pj.created_at DESC
  `, [pelangganId, ...dateParams]);
  
  // Hitung statistik
  const totalPenjualan = penjualan.length;
  const totalBarangTerjual = penjualan.reduce((sum, p) => sum + (p.jumlah_penjualan || 0), 0);
  const totalNilaiPenjualan = penjualan.reduce((sum, p) => sum + (p.total_nilai || 0), 0);
  
  // Group by periode
  let groupedData = {};
  if (periode === 'harian') {
    groupedData = groupByPeriode(penjualan, 'tanggal');
  } else if (periode === 'mingguan') {
    groupedData = groupByPeriode(penjualan, 'minggu');
  } else if (periode === 'bulanan') {
    groupedData = groupByPeriode(penjualan, 'bulan');
  }
  
  // Top selling products
  const productSales = {};
  penjualan.forEach(p => {
    if (!productSales[p.barang_nama]) {
      productSales[p.barang_nama] = {
        nama: p.barang_nama,
        kategori: p.kategori,
        totalTerjual: 0,
        totalNilai: 0
      };
    }
    productSales[p.barang_nama].totalTerjual += p.jumlah_penjualan || 0;
    productSales[p.barang_nama].totalNilai += p.total_nilai || 0;
  });
  
  const topProducts = Object.values(productSales)
    .sort((a, b) => b.totalTerjual - a.totalTerjual)
    .slice(0, 10);
  
  return {
    title: `Laporan Penjualan - ${namaToko}`,
    pelanggan: pelangganNama,
    toko: namaToko,
    date: currentDate,
    periode: dateParams.length > 0 ? `${dateParams[0]} s/d ${dateParams[dateParams.length-1] || 'sekarang'}` : 'Semua periode',
    summary: {
      totalPenjualan,
      totalBarangTerjual,
      totalNilaiPenjualan,
      rataRataPenjualanPerHari: totalPenjualan > 0 ? (totalBarangTerjual / totalPenjualan) : 0,
      rataRataNilaiPerTransaksi: totalPenjualan > 0 ? (totalNilaiPenjualan / totalPenjualan) : 0
    },
    topProducts,
    groupedData,
    data: { penjualan }
  };
}

/**
 * Generate laporan transaksi masuk (dari pemasok)
 */
async function generateLaporanTransaksiMasuk(pelangganId, pelangganNama, namaToko, currentDate, dateFilter, dateParams, status) {
  let statusFilter = '';
  let statusParams = [];
  
  if (status) {
    statusFilter = ' AND t.status = ?';
    statusParams = [status];
  }
  
  const [transaksi] = await db.query(`
    SELECT 
      t.*,
      p.nama as pemasok_nama,
      COUNT(DISTINCT ti.id_barang) as jumlah_jenis_barang,
      SUM(ti.jumlah_dibutuhkan) as total_qty
    FROM transaksi t
    LEFT JOIN penitip p ON t.pemasok_id = p.id_penitip
    LEFT JOIN transaksi_items ti ON t.id_transaksi = ti.id_transaksi
    WHERE t.pelanggan_id = ?${dateFilter}${statusFilter}
    GROUP BY t.id_transaksi
    ORDER BY t.created_at DESC
  `, [pelangganId, ...dateParams, ...statusParams]);
  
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
  const pengantaranSelesai = transaksi.filter(t => t.status_pengantaran === 'selesai').length;
  
  return {
    title: `Laporan Transaksi Masuk - ${namaToko}`,
    pelanggan: pelangganNama,
    toko: namaToko,
    date: currentDate,
    periode: dateParams.length > 0 ? `${dateParams[0]} s/d ${dateParams[dateParams.length-1] || 'sekarang'}` : 'Semua periode',
    summary: {
      totalTransaksi,
      totalNominal,
      transaksiLunas,
      transaksiBelumLunas,
      transaksiDraft,
      pengantaranSelesai,
      rataRataNominal: totalTransaksi > 0 ? (totalNominal / totalTransaksi) : 0,
      persentaseLunas: totalTransaksi > 0 ? ((transaksiLunas / totalTransaksi) * 100).toFixed(2) : 0
    },
    data: { transaksi }
  };
}

/**
 * Generate laporan stok barang di warung
 */
async function generateLaporanStokBarang(pelangganId, pelangganNama, namaToko, currentDate) {
  // Query stok barang yang ada di penitipan warung ini
  const [stokBarang] = await db.query(`
    SELECT 
      p.*,
      b.nama as barang_nama,
      b.harga as barang_harga,
      b.kategori,
      b.stok as stok_pusat,
      pt.nama as pemasok_nama,
      (p.stok * b.harga) as nilai_stok
    FROM penitipan p
    JOIN barang b ON p.barang_id = b.id_barang
    LEFT JOIN penitip pt ON p.penitip_id = pt.id_penitip
    WHERE p.pelanggan_id = ?
    ORDER BY p.stok DESC, b.nama ASC
  `, [pelangganId]);
  
  // Hitung statistik
  const totalJenisBarang = stokBarang.length;
  const totalStok = stokBarang.reduce((sum, s) => sum + (s.stok || 0), 0);
  const totalNilaiStok = stokBarang.reduce((sum, s) => sum + (s.nilai_stok || 0), 0);
  const stokMenipis = stokBarang.filter(s => s.stok <= 10).length;
  const stokHabis = stokBarang.filter(s => s.stok === 0).length;
  
  // Group by kategori
  const kategoriStok = {};
  stokBarang.forEach(s => {
    if (!kategoriStok[s.kategori]) {
      kategoriStok[s.kategori] = {
        kategori: s.kategori,
        jumlahJenis: 0,
        totalStok: 0,
        totalNilai: 0
      };
    }
    kategoriStok[s.kategori].jumlahJenis += 1;
    kategoriStok[s.kategori].totalStok += s.stok || 0;
    kategoriStok[s.kategori].totalNilai += s.nilai_stok || 0;
  });
  
  return {
    title: `Laporan Stok Barang - ${namaToko}`,
    pelanggan: pelangganNama,
    toko: namaToko,
    date: currentDate,
    periode: 'Real-time',
    summary: {
      totalJenisBarang,
      totalStok,
      totalNilaiStok,
      stokMenipis,
      stokHabis,
      rataRataStokPerBarang: totalJenisBarang > 0 ? (totalStok / totalJenisBarang) : 0
    },
    kategoriStok: Object.values(kategoriStok),
    data: { stokBarang }
  };
}

/**
 * Generate laporan keuangan warung
 */
async function generateLaporanKeuangan(pelangganId, pelangganNama, namaToko, currentDate, dateFilter, dateParams, periode) {
  // Pendapatan dari penjualan
  const [pendapatan] = await db.query(`
    SELECT 
      pj.*,
      b.nama as barang_nama,
      b.harga as barang_harga,
      (pj.jumlah_penjualan * b.harga) as total_nilai,
      DATE(pj.created_at) as tanggal,
      YEAR(pj.created_at) as tahun,
      MONTH(pj.created_at) as bulan
    FROM penjualan pj
    JOIN penitipan p ON pj.penitipan_id = p.id
    JOIN barang b ON p.barang_id = b.id_barang
    WHERE p.pelanggan_id = ?${dateFilter.replace('created_at', 'pj.created_at')}
    ORDER BY pj.created_at DESC
  `, [pelangganId, ...dateParams]);
  
  // Pengeluaran dari transaksi masuk (yang sudah dibayar)
  const [pengeluaran] = await db.query(`
    SELECT 
      t.*,
      DATE(t.tgl_transaksi) as tanggal,
      YEAR(t.tgl_transaksi) as tahun,
      MONTH(t.tgl_transaksi) as bulan
    FROM transaksi t
    WHERE t.pelanggan_id = ? AND t.status = 'paid'${dateFilter.replace('created_at', 't.tgl_transaksi')}
    ORDER BY t.tgl_transaksi DESC
  `, [pelangganId, ...dateParams]);
  
  // Hitung total
  const totalPendapatan = pendapatan.reduce((sum, p) => sum + (p.total_nilai || 0), 0);
  const totalPengeluaran = pengeluaran.reduce((sum, p) => sum + (parseFloat(p.nominal) || 0), 0);
  const keuntungan = totalPendapatan - totalPengeluaran;
  
  // Group by periode
  let groupedPendapatan = {};
  let groupedPengeluaran = {};
  
  if (periode === 'bulanan') {
    groupedPendapatan = groupByPeriode(pendapatan, 'bulan');
    groupedPengeluaran = groupByPeriode(pengeluaran, 'bulan');
  }
  
  return {
    title: `Laporan Keuangan - ${namaToko}`,
    pelanggan: pelangganNama,
    toko: namaToko,
    date: currentDate,
    periode: dateParams.length > 0 ? `${dateParams[0]} s/d ${dateParams[dateParams.length-1] || 'sekarang'}` : 'Semua periode',
    summary: {
      totalPendapatan,
      totalPengeluaran,
      keuntungan,
      marginKeuntungan: totalPendapatan > 0 ? ((keuntungan / totalPendapatan) * 100).toFixed(2) : 0,
      totalTransaksiPenjualan: pendapatan.length,
      totalTransaksiPembelian: pengeluaran.length
    },
    groupedPendapatan,
    groupedPengeluaran,
    data: { 
      pendapatan,
      pengeluaran
    }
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
        items: []
      };
    }
    
    // Handle different field names
    const nominal = item.total_nilai || item.nominal || 0;
    acc[key].totalNominal += parseFloat(nominal) || 0;
    acc[key].jumlahTransaksi += 1;
    acc[key].items.push(item);
    
    return acc;
  }, {});
}