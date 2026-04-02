import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Utility untuk membersihkan semua data auth dari storage
 * Gunakan ini jika ada masalah dengan token
 */
export const clearAuthStorage = async () => {
  try {
    console.log('🗑️ Clearing auth storage...');
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    console.log('✅ Auth storage cleared');
    return true;
  } catch (error) {
    console.error('❌ Error clearing auth storage:', error);
    return false;
  }
};

/**
 * Utility untuk debug storage
 */
export const debugStorage = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    const user = await AsyncStorage.getItem('user');
    
    console.log('🔍 Storage Debug:');
    console.log('Token:', token ? `${token.substring(0, 20)}...` : 'null');
    console.log('User:', user);
    
    if (token) {
      const parts = token.split('.');
      console.log('Token parts:', parts.length);
      console.log('Valid JWT format:', parts.length === 3);
    }
    
    return { token, user };
  } catch (error) {
    console.error('❌ Error debugging storage:', error);
    return null;
  }
};

/**
 * Validasi format token JWT
 */
export const isValidJWTFormat = (token: string): boolean => {
  if (!token) return false;
  const parts = token.split('.');
  return parts.length === 3;
};
