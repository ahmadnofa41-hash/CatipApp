-- Tambah kolom tanggal_pengiriman_diinginkan ke tabel request_barang
ALTER TABLE request_barang 
ADD COLUMN tanggal_pengiriman_diinginkan DATE NULL AFTER deskripsi;
