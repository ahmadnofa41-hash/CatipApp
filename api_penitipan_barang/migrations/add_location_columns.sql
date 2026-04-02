-- Migration untuk menambahkan/memastikan kolom lokasi ada di semua tabel yang relevan

-- Tabel penitip (pemasok) - sudah ada latitude & longitude
-- Pastikan tipe data sudah benar
ALTER TABLE `penitip` 
MODIFY COLUMN `latitude` DECIMAL(10,8) DEFAULT NULL,
MODIFY COLUMN `longitude` DECIMAL(11,8) DEFAULT NULL;

-- Tabel pelanggan - sudah ada latitude, longitude, toko_latitude, toko_longtitude
-- Perbaiki typo dan tipe data
ALTER TABLE `pelanggan`
MODIFY COLUMN `latitude` DECIMAL(10,8) DEFAULT NULL,
MODIFY COLUMN `longitude` DECIMAL(11,8) DEFAULT NULL,
MODIFY COLUMN `toko_latitude` DECIMAL(10,8) DEFAULT NULL,
MODIFY COLUMN `toko_longtitude` DECIMAL(11,8) DEFAULT NULL;

-- Tambahkan index untuk performa query berdasarkan lokasi
ALTER TABLE `penitip` ADD INDEX `idx_location` (`latitude`, `longitude`);
ALTER TABLE `pelanggan` ADD INDEX `idx_location` (`latitude`, `longitude`);
ALTER TABLE `pelanggan` ADD INDEX `idx_toko_location` (`toko_latitude`, `toko_longtitude`);

-- Catatan: 
-- DECIMAL(10,8) untuk latitude: range -90.00000000 to 90.00000000
-- DECIMAL(11,8) untuk longitude: range -180.00000000 to 180.00000000
