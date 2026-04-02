-- Tabel untuk menyimpan items dalam request barang (multiple items per request)
CREATE TABLE IF NOT EXISTS request_barang_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  request_barang_id INT NOT NULL,
  barang_id INT NOT NULL,
  jumlah_dibutuhkan INT DEFAULT 1,
  harga_estimasi DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (request_barang_id) REFERENCES request_barang(id) ON DELETE CASCADE,
  FOREIGN KEY (barang_id) REFERENCES barang(id)
);

-- Hapus kolom barang_id, jumlah_dibutuhkan, harga_estimasi dari request_barang
-- karena sekarang ada di request_barang_items
ALTER TABLE request_barang 
  DROP COLUMN barang_id,
  DROP COLUMN jumlah_dibutuhkan,
  DROP COLUMN harga_estimasi;
