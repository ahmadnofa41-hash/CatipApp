-- Tabel untuk menyimpan OTP codes sementara
CREATE TABLE IF NOT EXISTS `otp_codes` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `no_telpon` varchar(255) NOT NULL,
  `otp` varchar(6) NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `no_telpon` (`no_telpon`),
  KEY `idx_expires` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Tabel untuk menyimpan OTP codes untuk forgot password';

-- Cleanup expired OTP codes (jalankan secara periodik atau via cron job)
-- DELETE FROM otp_codes WHERE expires_at < NOW();
