const db = require('../config/database');
const { createNotification } = require('./notificationController');

/**
 * Helper function untuk mengurangi stok barang
 * - Auto update status jadi 'nonaktif' jika stok = 0
 * - Kirim notifikasi ke admin jika stok <= 20 (pertama kali)
 */
exports.reduceStock = async (connection, barangId, jumlah) => {
  console.log(`📦 REDUCE STOCK: Barang ID ${barangId}, Jumlah: ${jumlah}`);
  
  // Ambil data barang sebelum dikurangi
  const [barangBefore] = await connection.query(
    'SELECT stok, nama, status FROM barang WHERE id_barang = ?',
    [barangId]
  );
  
  if (barangBefore.length === 0) {
    throw new Error(`Barang dengan ID ${barangId} tidak ditemukan`);
  }
  
  const stokSebelum = barangBefore[0].stok;
  const namaBarang = barangBefore[0].nama;
  
  console.log(`📦 ${namaBarang}: Stok sebelum ${stokSebelum}, akan dikurangi ${jumlah}`);
  
  // Validasi stok cukup
  if (stokSebelum < jumlah) {
    throw new Error(`Stok ${namaBarang} tidak mencukupi. Tersedia: ${stokSebelum}, Dibutuhkan: ${jumlah}`);
  }
  
  const stokSesudah = stokSebelum - jumlah;
  
  // Update stok
  await connection.query(
    'UPDATE barang SET stok = ? WHERE id_barang = ?',
    [stokSesudah, barangId]
  );
  
  console.log(`📦 ${namaBarang}: Stok sesudah ${stokSesudah}`);
  
  // Auto update status jadi nonaktif jika stok = 0
  if (stokSesudah === 0) {
    await connection.query(
      'UPDATE barang SET status = ? WHERE id_barang = ?',
      ['nonaktif', barangId]
    );
    
    console.log(`🚫 ${namaBarang}: Status diubah menjadi nonaktif (stok habis)`);
    
    // Notifikasi ke admin: stok habis
    await notifyAdminsStockEmpty(namaBarang);
  }
  
  // Notifikasi ke admin jika stok <= 20 (hanya pertama kali menyentuh threshold)
  if (stokSebelum > 20 && stokSesudah <= 20 && stokSesudah > 0) {
    console.log(`⚠️ ${namaBarang}: Stok menipis (${stokSesudah} unit)`);
    await notifyAdminsLowStock(namaBarang, stokSesudah);
  }
  
  return {
    stokSebelum,
    stokSesudah,
    statusChanged: stokSesudah === 0
  };
};

/**
 * Helper function untuk menambah stok barang (restore)
 * - Auto update status jadi 'aktif' jika sebelumnya nonaktif karena stok 0
 */
exports.restoreStock = async (connection, barangId, jumlah) => {
  console.log(`🔄 RESTORE STOCK: Barang ID ${barangId}, Jumlah: ${jumlah}`);
  
  // Ambil data barang sebelum ditambah
  const [barangBefore] = await connection.query(
    'SELECT stok, nama, status FROM barang WHERE id_barang = ?',
    [barangId]
  );
  
  if (barangBefore.length === 0) {
    throw new Error(`Barang dengan ID ${barangId} tidak ditemukan`);
  }
  
  const stokSebelum = barangBefore[0].stok;
  const statusSebelum = barangBefore[0].status;
  const namaBarang = barangBefore[0].nama;
  const stokSesudah = stokSebelum + jumlah;
  
  console.log(`🔄 ${namaBarang}: Stok sebelum ${stokSebelum}, akan ditambah ${jumlah}`);
  
  // Update stok
  await connection.query(
    'UPDATE barang SET stok = ? WHERE id_barang = ?',
    [stokSesudah, barangId]
  );
  
  console.log(`🔄 ${namaBarang}: Stok sesudah ${stokSesudah}`);
  
  // Auto update status jadi aktif jika sebelumnya nonaktif dan stok > 0
  if (statusSebelum === 'nonaktif' && stokSesudah > 0) {
    await connection.query(
      'UPDATE barang SET status = ? WHERE id_barang = ?',
      ['aktif', barangId]
    );
    
    console.log(`✅ ${namaBarang}: Status diubah menjadi aktif (stok tersedia)`);
  }
  
  return {
    stokSebelum,
    stokSesudah,
    statusChanged: statusSebelum === 'nonaktif' && stokSesudah > 0
  };
};

/**
 * Kirim notifikasi ke semua admin tentang stok menipis
 */
async function notifyAdminsLowStock(namaBarang, stokTersisa) {
  try {
    // Ambil semua user dengan role admin
    const [admins] = await db.query(
      'SELECT id_user FROM user WHERE role = ?',
      ['admin']
    );
    
    // Kirim notifikasi ke setiap admin
    for (const admin of admins) {
      await createNotification(
        admin.id_user,
        '⚠️ Stok Menipis',
        `Stok ${namaBarang} tinggal ${stokTersisa} unit. Segera lakukan restock!`,
        'warning'
      );
    }
    
    console.log(`📢 Notifikasi stok menipis dikirim untuk ${namaBarang} (${stokTersisa} unit)`);
  } catch (error) {
    console.error('Error sending low stock notification:', error);
  }
}

/**
 * Kirim notifikasi ke semua admin tentang stok habis
 */
async function notifyAdminsStockEmpty(namaBarang) {
  try {
    // Ambil semua user dengan role admin
    const [admins] = await db.query(
      'SELECT id_user FROM user WHERE role = ?',
      ['admin']
    );
    
    // Kirim notifikasi ke setiap admin
    for (const admin of admins) {
      await createNotification(
        admin.id_user,
        '🚨 Stok Habis',
        `Stok ${namaBarang} telah habis dan status diubah menjadi nonaktif. Segera lakukan restock!`,
        'error'
      );
    }
    
    console.log(`📢 Notifikasi stok habis dikirim untuk ${namaBarang}`);
  } catch (error) {
    console.error('Error sending empty stock notification:', error);
  }
}

/**
 * Validasi stok tersedia untuk multiple items
 */
exports.validateStockAvailability = async (connection, items) => {
  for (const item of items) {
    const [barang] = await connection.query(
      'SELECT stok, nama FROM barang WHERE id_barang = ?',
      [item.barang_id || item.id_barang]
    );
    
    if (barang.length === 0) {
      throw new Error(`Barang dengan ID ${item.barang_id || item.id_barang} tidak ditemukan`);
    }
    
    const jumlahDibutuhkan = item.jumlah_dibutuhkan || item.jumlah;
    
    if (barang[0].stok < jumlahDibutuhkan) {
      throw new Error(`Stok ${barang[0].nama} tidak mencukupi. Tersedia: ${barang[0].stok}, Dibutuhkan: ${jumlahDibutuhkan}`);
    }
  }
};
