# Struktur Database - Kolom ID Format Biasa

Database menggunakan format kolom `id` biasa untuk semua tabel dengan AUTO_INCREMENT.

## Format ID yang Digunakan: `id`

### Contoh Penggunaan di Backend:

```javascript
// userController.js
'SELECT * FROM user WHERE id = ?'
'UPDATE user SET ... WHERE id = ?'

// penitipController.js
'SELECT id FROM penitip WHERE user_id = ?'
'UPDATE penitip SET ... WHERE id = ?'

// pelangganController.js
'SELECT id FROM pelanggan WHERE user_id = ?'
'UPDATE pelanggan SET ... WHERE id = ?'

// barangController.js
'SELECT * FROM barang WHERE id = ?'
'DELETE FROM barang WHERE id = ?'

// requestBarangController.js
'SELECT * FROM request_barang WHERE id = ?'
'INSERT INTO request_barang_items (request_barang_id, ...)'

// transaksiController.js
'SELECT t.*, ... FROM transaksi t WHERE t.id = ?'
'UPDATE transaksi SET ... WHERE id = ?'
```

### Frontend (React Native):
```javascript
item.id
keyExtractor={(item) => item.id.toString()}
```

## Relasi Antar Tabel:

```
user (id) ──→ penitip (user_id)
user (id) ──→ pelanggan (user_id)
user (id) ──→ notifications (user_id)

penitip (id) ──→ pelanggan (pemasok_id)
penitip (id) ──→ transaksi (pemasok_id)
penitip (id) ──→ penitipan (penitip_id)
penitip (id) ──→ pengantaran (pemasok_id)

pelanggan (id) ──→ request_barang (pelanggan_id)
pelanggan (id) ──→ transaksi (pelanggan_id)
pelanggan (id) ──→ penitipan (warung_id)
pelanggan (id) ──→ pengantaran (pelanggan_id)

barang (id) ──→ request_barang_items (barang_id)
barang (id) ──→ transaksi_items (barang_id)
barang (id) ──→ penitipan (barang_id)

request_barang (id) ──→ request_barang_items (request_barang_id)
request_barang (id) ──→ pengantaran (request_barang_id)

transaksi (id) ──→ transaksi_items (transaksi_id)

penitipan (id) ──→ penjualan (penitipan_id)
```

## Status Saat Ini:

✅ **Semua controller sudah menggunakan format `id` biasa**
✅ **Database menggunakan kolom `id` dengan AUTO_INCREMENT**
✅ **Foreign key relationships sudah benar**
✅ **Frontend kompatibel dengan format `id` biasa**

## Script Update Otomatis

Buat script untuk replace semua occurrence:

```bash
# Contoh untuk tabel user
find . -name "*.js" -exec sed -i 's/user WHERE id =/user WHERE user_id =/g' {} \;
find . -name "*.js" -exec sed -i 's/user SET.*WHERE id =/user SET.*WHERE user_id =/g' {} \;

# Ulangi untuk semua tabel lainnya
```

## Testing Checklist

- [ ] Login masih berfungsi
- [ ] CRUD user berfungsi
- [ ] CRUD penitip berfungsi  
- [ ] CRUD pelanggan berfungsi
- [ ] CRUD barang berfungsi
- [ ] Request barang berfungsi
- [ ] Transaksi berfungsi
- [ ] Foreign key relationships masih bekerja
- [ ] Frontend masih bisa load data

## Catatan Penting

1. **Backup database** sebelum menjalankan script
2. **Test di development** terlebih dahulu
3. **Update semua query** di backend
4. **Update frontend** untuk menggunakan nama kolom baru
5. **Test semua fitur** setelah perubahan