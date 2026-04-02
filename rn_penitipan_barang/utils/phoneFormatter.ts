/**
 * Utility untuk nomor telepon - format fleksibel
 * Mendukung: 08XXXXXXXXX atau +62-XXX-XXXX-XXXX
 */

/**
 * Ekstrak nomor bersih (hanya angka)
 */
export const cleanPhoneNumber = (phone: string): string => {
  return phone.replace(/[^0-9]/g, '');
};

/**
 * Validasi nomor telepon Indonesia
 */
export const validatePhoneNumber = (phone: string): boolean => {
  const cleaned = cleanPhoneNumber(phone);
  
  // Minimal 10 digit
  if (cleaned.length < 10) return false;
  
  // Harus dimulai dengan 08 atau 62
  return cleaned.startsWith('08') || cleaned.startsWith('62');
};

/**
 * Normalize nomor ke format 08XXXXXXXXX untuk backend
 * Menghapus semua karakter non-angka dan konversi +62 ke 08
 */
export const normalizePhoneNumber = (phone: string): string => {
  // Hapus semua karakter non-angka kecuali +
  let cleaned = phone.replace(/[^0-9+]/g, '');
  
  // Hapus + di awal jika ada
  cleaned = cleaned.replace(/^\+/, '');
  
  // Jika dimulai dengan 62, ganti dengan 0
  if (cleaned.startsWith('62')) {
    cleaned = '0' + cleaned.substring(2);
  }
  
  // Jika tidak dimulai dengan 0, tambahkan 0
  if (!cleaned.startsWith('0')) {
    cleaned = '0' + cleaned;
  }
  
  return cleaned;
};

/**
 * Format nomor untuk display (opsional, tidak memaksa format)
 * Hanya membersihkan karakter aneh, tidak mengubah format user
 */
export const formatPhoneDisplay = (phone: string): string => {
  // Hanya izinkan angka, +, -, dan spasi
  return phone.replace(/[^0-9+\-\s]/g, '');
};
