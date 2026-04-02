-- Fix column name typo in request_barang_items table
-- The column 'id _request_barang' has a space that needs to be removed

-- First, check if the column with space exists
-- If it exists, rename it to the correct name
ALTER TABLE request_barang_items 
CHANGE COLUMN `id _request_barang` `id_request_barang` int unsigned NOT NULL;

-- Update the foreign key constraint if needed
-- Drop the old constraint
ALTER TABLE request_barang_items 
DROP FOREIGN KEY request_barang_items_ibfk_1;

-- Add the correct constraint
ALTER TABLE request_barang_items 
ADD CONSTRAINT request_barang_items_ibfk_1 
FOREIGN KEY (id_request_barang) REFERENCES request_barang (id_request_barang) ON DELETE CASCADE;