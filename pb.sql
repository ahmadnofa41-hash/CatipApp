-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               8.4.3 - MySQL Community Server - GPL
-- Server OS:                    Win64
-- HeidiSQL Version:             12.8.0.6908
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Dumping database structure for penitipan_barang
CREATE DATABASE IF NOT EXISTS `penitipan_barang` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `penitipan_barang`;

-- Data exporting was unselected.

-- Dumping structure for table penitipan_barang.user
CREATE TABLE IF NOT EXISTS `user` (
  `id_user` int unsigned NOT NULL AUTO_INCREMENT,
  `role` enum('admin','pemasok','pelanggan') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `no_telpon` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `password` varchar(255) NOT NULL,
  PRIMARY KEY (`id_user`) USING BTREE,
  UNIQUE KEY `unique_no_telpon` (`no_telpon`),
  UNIQUE KEY `unique_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='tabel untuk menyimpan data pengguna';

-- Dumping structure for table penitipan_barang.barang
CREATE TABLE IF NOT EXISTS `barang` (
  `id_barang` int unsigned NOT NULL AUTO_INCREMENT,
  `nama` varchar(255) NOT NULL DEFAULT '',
  `foto` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `harga` decimal(10,2) NOT NULL DEFAULT (0),
  `kategori` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `stok` int NOT NULL,
  `deskripsi` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `status` enum('aktif','nonaktif') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'aktif',
  `created_at` timestamp NULL DEFAULT (now()),
  PRIMARY KEY (`id_barang`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Tabel untuk menyimpan data barang';

-- Data exporting was unselected.

-- Dumping structure for table penitipan_barang.otp_codes
CREATE TABLE IF NOT EXISTS `otp_codes` (
  `id_otp_codes` int NOT NULL AUTO_INCREMENT,
  `identifier` varchar(255) NOT NULL,
  `otp` varchar(6) NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_otp_codes`) USING BTREE,
  UNIQUE KEY `no_telpon` (`identifier`),
  UNIQUE KEY `unique_identifier` (`identifier`),
  KEY `idx_no_telpon` (`identifier`),
  KEY `idx_expires` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table penitipan_barang.penitip
CREATE TABLE IF NOT EXISTS `penitip` (
  `id_penitip` int unsigned NOT NULL AUTO_INCREMENT,
  `id_user` int unsigned NOT NULL,
  `nama` varchar(225) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT '',
  `jenis_kelamin` enum('laki_laki','perempuan') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `alamat` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `status` enum('aktif','nonaktif') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'aktif',
  `tgl_lahir` date NOT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT (now()),
  PRIMARY KEY (`id_penitip`) USING BTREE,
  UNIQUE KEY `user_id` (`id_user`) USING BTREE,
  KEY `idx_location` (`latitude`,`longitude`),
  CONSTRAINT `FK_penitip_user` FOREIGN KEY (`id_user`) REFERENCES `user` (`id_user`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='tabel untuk menyimpan data identitas penitip/supplier';

-- Data exporting was unselected.

-- Dumping structure for table penitipan_barang.pelanggan
CREATE TABLE IF NOT EXISTS `pelanggan` (
  `id_pelanggan` int unsigned NOT NULL AUTO_INCREMENT,
  `id_user` int unsigned NOT NULL DEFAULT '0',
  `id_penitip` int unsigned DEFAULT NULL,
  `nama` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT '',
  `tgl_lahir` date NOT NULL,
  `jenis_kelamin` enum('laki_laki','perempuan') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `alamat` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `status` enum('aktif','nonaktif') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'aktif',
  `nama_toko` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT '-',
  `alamat_toko` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `toko_latitude` decimal(10,8) DEFAULT NULL,
  `toko_longtitude` decimal(11,8) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT (now()),
  PRIMARY KEY (`id_pelanggan`) USING BTREE,
  UNIQUE KEY `user_id` (`id_user`) USING BTREE,
  KEY `idx_location` (`latitude`,`longitude`),
  KEY `idx_toko_location` (`toko_latitude`,`toko_longtitude`),
  KEY `FK_pelanggan_penitip` (`id_penitip`) USING BTREE,
  CONSTRAINT `FK_owner_warung_user` FOREIGN KEY (`id_user`) REFERENCES `user` (`id_user`),
  CONSTRAINT `FK_pelanggan_penitip` FOREIGN KEY (`id_penitip`) REFERENCES `penitip` (`id_penitip`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Tabel yang berisikan data data si pemilik warung';

-- Data exporting was unselected.

-- Dumping structure for table penitipan_barang.request_barang
CREATE TABLE IF NOT EXISTS `request_barang` (
  `id_request_barang` int unsigned NOT NULL AUTO_INCREMENT,
  `pelanggan_id` int unsigned NOT NULL,
  `status` enum('draft','pending','proses','dibatalkan','selesai') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'pending',
  `tanggal_request` date DEFAULT NULL,
  `tanggal_pengiriman_diinginkan` date DEFAULT NULL,
  `catatan_admin` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_request_barang`) USING BTREE,
  KEY `FK_request_barang_pelanggan` (`pelanggan_id`),
  CONSTRAINT `FK_request_barang_pelanggan` FOREIGN KEY (`pelanggan_id`) REFERENCES `pelanggan` (`id_pelanggan`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table penitipan_barang.request_barang_items
CREATE TABLE IF NOT EXISTS `request_barang_items` (
  `id_request_barang_items` int unsigned NOT NULL AUTO_INCREMENT,
  `id_request_barang` int unsigned NOT NULL,
  `id_barang` int unsigned NOT NULL,
  `jumlah_dibutuhkan` int DEFAULT '1',
  `harga_estimasi` decimal(10,2) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_request_barang_items`) USING BTREE,
  KEY `barang_id` (`id_barang`) USING BTREE,
  KEY `request_barang_id` (`id_request_barang`) USING BTREE,
  CONSTRAINT `request_barang_items_ibfk_1` FOREIGN KEY (`id_request_barang`) REFERENCES `request_barang` (`id_request_barang`) ON DELETE CASCADE,
  CONSTRAINT `request_barang_items_ibfk_2` FOREIGN KEY (`id_barang`) REFERENCES `barang` (`id_barang`)
) ENGINE=InnoDB AUTO_INCREMENT=50 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table penitipan_barang.transaksi
CREATE TABLE IF NOT EXISTS `transaksi` (
  `id_transaksi` int unsigned NOT NULL AUTO_INCREMENT,
  `pemasok_id` int unsigned DEFAULT NULL,
  `pelanggan_id` int unsigned DEFAULT NULL,
  `nominal` decimal(10,2) NOT NULL DEFAULT '0.00',
  `tgl_transaksi` date NOT NULL,
  `status` enum('draft','unpaid','paid') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'unpaid',
  `created_at` timestamp NOT NULL DEFAULT (now()),
  `updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  `status_pengantaran` enum('belum_diantar','dalam_perjalanan','selesai') DEFAULT 'belum_diantar',
  `bukti_pengantaran` varchar(255) DEFAULT NULL,
  `catatan_pengantaran` text,
  `latitude_pengantaran` decimal(10,8) DEFAULT NULL,
  `longitude_pengantaran` decimal(11,8) DEFAULT NULL,
  PRIMARY KEY (`id_transaksi`) USING BTREE,
  KEY `FK_transaksi_penitip` (`pemasok_id`) USING BTREE,
  KEY `FK_transaksi_pelanggan` (`pelanggan_id`),
  CONSTRAINT `FK_transaksi_pelanggan` FOREIGN KEY (`pelanggan_id`) REFERENCES `pelanggan` (`id_pelanggan`),
  CONSTRAINT `FK_transaksi_penitip` FOREIGN KEY (`pemasok_id`) REFERENCES `penitip` (`id_penitip`)
) ENGINE=InnoDB AUTO_INCREMENT=42 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Tabel untuk menyimpan data transaksi';

-- Data exporting was unselected.

-- Dumping structure for table penitipan_barang.transaksi_items
CREATE TABLE IF NOT EXISTS `transaksi_items` (
  `id_transaksi_items` int unsigned NOT NULL AUTO_INCREMENT,
  `id_transaksi` int unsigned NOT NULL,
  `id_barang` int unsigned NOT NULL,
  `jumlah_dibutuhkan` int NOT NULL,
  `harga` decimal(10,2) NOT NULL DEFAULT (0),
  PRIMARY KEY (`id_transaksi_items`) USING BTREE,
  KEY `FK_transaksi_items_transaksi` (`id_transaksi`) USING BTREE,
  KEY `FK__barang` (`id_barang`) USING BTREE,
  CONSTRAINT `FK__barang` FOREIGN KEY (`id_barang`) REFERENCES `barang` (`id_barang`),
  CONSTRAINT `FK_transaksi_items_transaksi` FOREIGN KEY (`id_transaksi`) REFERENCES `transaksi` (`id_transaksi`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Untuk detail transaksi';

-- Data exporting was unselected.

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
