-- Tabel pengantaran untuk tracking pengiriman barang dari request
CREATE TABLE IF NOT EXISTS `pengantaran` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `request_barang_id` int unsigned NOT NULL,
  `pemasok_id` int unsigned NOT NULL,
  `pelanggan_id` int unsigned NOT NULL,
  `tanggal_pengantaran` date NOT NULL,
  `status` enum('pending','dalam_perjalanan','selesai','dibatalkan') NOT NULL DEFAULT 'pending',
  `catatan` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `FK_pengantaran_request` (`request_barang_id`),
  KEY `FK_pengantaran_pemasok` (`pemasok_id`),
  KEY `FK_pengantaran_pelanggan` (`pelanggan_id`),
  CONSTRAINT `FK_pengantaran_request` FOREIGN KEY (`request_barang_id`) REFERENCES `request_barang` (`id`) ON DELETE CASCADE,
  CONSTRAINT `FK_pengantaran_pemasok` FOREIGN KEY (`pemasok_id`) REFERENCES `penitip` (`id`),
  CONSTRAINT `FK_pengantaran_pelanggan` FOREIGN KEY (`pelanggan_id`) REFERENCES `pelanggan` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
