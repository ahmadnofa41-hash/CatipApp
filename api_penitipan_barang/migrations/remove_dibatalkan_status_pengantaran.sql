-- Migration: Remove 'dibatalkan' status from pengantaran table
-- Date: 2024

USE penitipan_barang;

-- Step 1: Update any existing 'dibatalkan' records to 'pending'
UPDATE pengantaran 
SET status = 'pending' 
WHERE status = 'dibatalkan';

-- Step 2: Modify the enum to remove 'dibatalkan'
ALTER TABLE pengantaran 
MODIFY COLUMN status ENUM('pending', 'dalam_perjalanan', 'selesai') NOT NULL DEFAULT 'pending';

-- Verification query
SELECT DISTINCT status FROM pengantaran;
