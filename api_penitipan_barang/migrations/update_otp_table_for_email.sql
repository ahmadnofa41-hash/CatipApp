-- Update OTP table untuk support email
ALTER TABLE otp_codes 
CHANGE COLUMN no_telpon identifier VARCHAR(255) NOT NULL,
ADD UNIQUE KEY unique_identifier (identifier);