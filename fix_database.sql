-- Fix untuk database schema yang bermasalah

-- 1. Fix kolom yang salah nama di request_barang_items
-- Kolom `id _request_barang` seharusnya `id_request_barang` (tanpa spasi)
ALTER TABLE `request_barang_items` 
CHANGE COLUMN `id _request_barang` `id_request_barang` int unsigned NOT NULL;

-- 2. Update foreign key constraint yang rusak karena nama kolom salah
ALTER TABLE `request_barang_items` 
DROP FOREIGN KEY `request_barang_items_ibfk_1`;

ALTER TABLE `request_barang_items` 
ADD CONSTRAINT `request_barang_items_ibfk_1` 
FOREIGN KEY (`id_request_barang`) REFERENCES `request_barang` (`id_request_barang`) ON DELETE CASCADE;

-- 3. Update index yang menggunakan nama kolom lama
ALTER TABLE `request_barang_items` 
DROP INDEX `request_barang_id`;

ALTER TABLE `request_barang_items` 
ADD INDEX `request_barang_id` (`id_request_barang`);