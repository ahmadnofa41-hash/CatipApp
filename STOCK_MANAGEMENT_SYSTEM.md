# Sistem Manajemen Stok Barang

## Overview
Sistem ini mengelola stok barang dengan aturan yang jelas untuk menghindari double reduction dan memastikan konsistensi data.

## Aturan Pengurangan Stok

### 1. Pelanggan Membuat Permintaan (Request)
**Kapan stok dikurangi:**
- ✅ Saat status request = `pending` (langsung atau diubah dari draft)
- ❌ Saat status request = `draft` (tidak mengurangi stok)

**Alur:**
```
draft → pending: KURANGI STOK
pending → proses: STOK TETAP (sudah dikurangi)
proses → selesai: STOK TETAP (sudah dikurangi)
pending → dibatalkan: KEMBALIKAN STOK
```

### 2. Pemasok Membuat Transaksi Langsung
**Kapan stok dikurangi:**
- ✅ Saat membuat transaksi baru tanpa request_id
- ✅ Saat mengupdate transaksi langsung
- ✅ Saat menghapus transaksi langsung (stok dikembalikan)

### 3. Pemasok Memproses Permintaan (Request → Transaksi)
**Kapan stok TIDAK dikurangi:**
- ❌ Saat membuat transaksi dengan request_id (stok sudah dikurangi saat request dibuat)
- ❌ Saat mengupdate transaksi dari request
- ❌ Saat menghapus transaksi dari request (stok tidak dikembalikan)

## Implementasi Backend

### TransaksiController.js
```javascript
// Parameter request_id menentukan apakah stok perlu dikurangi
const { request_id } = req.body;

if (!request_id) {
  // Transaksi langsung - kurangi stok
  await validateStockAvailability(connection, items);
  await reduceStock(connection, item.barang_id, item.jumlah);
} else {
  // Transaksi dari request - stok sudah dikurangi
  console.log('Transaksi dari request - stok sudah dikurangi');
}
```

### RequestBarangController.js
```javascript
// Status pending = stok dikurangi
if (requestStatus === 'pending') {
  await validateStockAvailability(connection, items);
  await reduceStock(connection, item.barang_id, jumlah);
}

// Status dibatalkan = stok dikembalikan
if (oldStatus === 'pending' && status === 'dibatalkan') {
  await restoreStock(connection, item.id_barang, item.jumlah_dibutuhkan);
}
```

## Implementasi Frontend

### add-transaksi.tsx
```typescript
const transaksiData = {
  // ... data lainnya
  request_id: requestId ? Number(requestId) : null, // Kirim request_id ke backend
  items: items.map(item => ({
    barang_id: Number(item.barang_id),
    jumlah: Number(item.jumlah),
    harga: Number(item.harga)
  }))
};
```

## Logging System

### Stok Dikurangi (reduceStock)
```
📦 REDUCE STOCK: Barang ID 1, Jumlah: 5
📦 Beras 5kg: Stok sebelum 100, akan dikurangi 5
📦 Beras 5kg: Stok sesudah 95
```

### Stok Dikembalikan (restoreStock)
```
🔄 RESTORE STOCK: Barang ID 1, Jumlah: 5
🔄 Beras 5kg: Stok sebelum 95, akan ditambah 5
🔄 Beras 5kg: Stok sesudah 100
```

### Request Status Changes
```
📋 Request status: draft → pending - KURANGI STOK
📋 Request status: pending → proses - STOK TETAP (sudah dikurangi)
📋 Request status: pending → dibatalkan - KEMBALIKAN STOK
```

### Transaksi Creation
```
🔄 Creating transaksi: { request_id: null, items_count: 3 }
📦 Transaksi langsung - validasi dan kurangi stok

🔄 Creating transaksi: { request_id: 15, items_count: 2 }
📋 Transaksi dari request - stok sudah dikurangi saat request dibuat
```

## Status Barang Otomatis

### Auto Nonaktif
- Saat stok = 0 → status berubah menjadi `nonaktif`
- Notifikasi dikirim ke admin

### Auto Aktif
- Saat stok > 0 dan status sebelumnya `nonaktif` → status berubah menjadi `aktif`

## Notifikasi Admin

### Stok Menipis (≤ 20)
- ⚠️ Notifikasi warning
- Hanya dikirim sekali saat pertama kali menyentuh threshold

### Stok Habis (= 0)
- 🚨 Notifikasi error
- Status barang otomatis menjadi nonaktif

## Testing Scenarios

### Scenario 1: Request → Transaksi
1. Pelanggan buat request (draft) → Stok tidak berubah
2. Admin approve request (pending) → Stok berkurang
3. Pemasok proses request → Transaksi dibuat, stok tidak berkurang lagi
4. Status request berubah ke proses → Stok tetap

### Scenario 2: Transaksi Langsung
1. Pemasok buat transaksi langsung → Stok berkurang
2. Pemasok edit transaksi → Stok lama dikembalikan, stok baru dikurangi
3. Pemasok hapus transaksi → Stok dikembalikan

### Scenario 3: Request Dibatalkan
1. Pelanggan buat request (pending) → Stok berkurang
2. Pelanggan batalkan request → Stok dikembalikan
3. Status request berubah ke dibatalkan

## Error Handling

### Stok Tidak Mencukupi
```javascript
throw new Error(`Stok ${namaBarang} tidak mencukupi. Tersedia: ${stokTersedia}, Dibutuhkan: ${jumlahDibutuhkan}`);
```

### Barang Tidak Ditemukan
```javascript
throw new Error(`Barang dengan ID ${barangId} tidak ditemukan`);
```

## Database Schema Impact

### Tabel `barang`
- `stok` (int) - Jumlah stok tersedia
- `status` (enum: 'aktif', 'nonaktif') - Status barang

### Tabel `request_barang`
- `status` (enum: 'draft', 'pending', 'proses', 'dibatalkan', 'selesai')

### Tabel `transaksi`
- Tidak ada field khusus untuk tracking request_id (dikirim via body)

## Best Practices

1. **Selalu gunakan transaction** untuk operasi yang melibatkan multiple tables
2. **Validasi stok sebelum mengurangi** untuk menghindari stok negatif
3. **Log setiap perubahan stok** untuk audit trail
4. **Kirim notifikasi ke admin** untuk stok menipis/habis
5. **Gunakan request_id parameter** untuk membedakan transaksi langsung vs dari request