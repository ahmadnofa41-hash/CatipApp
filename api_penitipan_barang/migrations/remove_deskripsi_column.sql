-- Hapus kolom deskripsi dari tabel request_barang (sudah tidak digunakan)
ALTER TABLE request_barang DROP COLUMN IF EXISTS deskripsi;
