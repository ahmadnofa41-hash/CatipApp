-- Fix column name with space in request_barang_items table
USE penitipan_barang;

-- Rename column to remove space
ALTER TABLE request_barang_items 
CHANGE COLUMN `id _request_barang` `id_request_barang` int unsigned NOT NULL;

-- Verify the change
DESCRIBE request_barang_items;