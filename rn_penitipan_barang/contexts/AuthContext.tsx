import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { setAuthContextRef } from '../services/api';

interface User {
  id: number;
  role: string;
  no_telpon: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, userData: User) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
  showTokenExpiredModal: boolean;
  handleTokenExpired: () => void;
  hideTokenExpiredModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Storage helper untuk web dan mobile
const storage = {
  async getItem(key: string): Promise<string | null> {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          return window.localStorage.getItem(key);
        }
        return null;
      }
      return AsyncStorage.getItem(key);
    } catch (error) {
      console.error('Storage getItem error:', error);
      return null;
    }
  },
  async setItem(key: string, value: string): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(key, value);
        }
        return;
      }
      return AsyncStorage.setItem(key, value);
    } catch (error) {
      console.error('Storage setItem error:', error);
    }
  },
  async removeItem(key: string): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.removeItem(key);
        }
        return;
      }
      return AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Storage removeItem error:', error);
    }
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showTokenExpiredModal, setShowTokenExpiredModal] = useState(false);

  useEffect(() => {
    loadStoredAuth();
    // Set reference untuk API service
    setAuthContextRef({ handleTokenExpired });
  }, []);

  const loadStoredAuth = async () => {
    try {
      console.log('🔄 Loading stored auth...');
      const storedToken = await storage.getItem('token');
      const storedUser = await storage.getItem('user');
      
      console.log('🔑 Stored token:', storedToken ? storedToken.substring(0, 20) + '...' : 'null');
      console.log('👤 Stored user:', storedUser);
      
      if (storedToken && storedUser) {
        // Validasi token format
        if (storedToken.split('.').length === 3) {
          const parsedUser = JSON.parse(storedUser);
          
          // Ensure user ID is a number
          const userWithNumericId = {
            ...parsedUser,
            id: typeof parsedUser.id === 'string' ? parseInt(parsedUser.id) : parsedUser.id
          };
          
          console.log('🔍 Parsed user:', parsedUser);
          console.log('🔍 User with numeric ID:', userWithNumericId);
          
          setToken(storedToken);
          setUser(userWithNumericId);
          console.log('✅ Auth loaded from storage');
        } else {
          console.log('⚠️ Invalid token format, clearing storage');
          await storage.removeItem('token');
          await storage.removeItem('user');
        }
      } else {
        console.log('⚠️ No stored auth found');
      }
    } catch (error) {
      console.error('❌ Error loading stored auth:', error);
      // Clear corrupted data
      await storage.removeItem('token');
      await storage.removeItem('user');
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (authToken: string, userData: User) => {
    try {
      console.log('🔐 Storing auth data...');
      console.log('🔑 Token:', authToken.substring(0, 20) + '...');
      console.log('👤 User data:', userData);
      console.log('🔍 User ID type:', typeof userData.id, 'Value:', userData.id);
      
      // Ensure user ID is stored as number
      const userToStore = {
        ...userData,
        id: typeof userData.id === 'string' ? parseInt(userData.id) : userData.id
      };
      
      console.log('🔍 User to store:', userToStore);
      
      await storage.setItem('token', authToken);
      await storage.setItem('user', JSON.stringify(userToStore));
      setToken(authToken);
      setUser(userToStore);
      
      console.log('✅ Auth data stored successfully');
    } catch (error) {
      console.error('❌ Error storing auth:', error);
    }
  };

  const logout = async () => {
    try {
      console.log('🚪 Starting logout process...');
      console.log('📱 Platform:', Platform.OS);
      console.log('👤 Current user:', user);
      console.log('🔑 Current token:', token ? 'exists' : 'null');
      
      // Clear storage first
      console.log('🗑️ Clearing storage...');
      await storage.removeItem('token');
      await storage.removeItem('user');
      
      console.log('✅ Storage cleared successfully');
      
      // Clear state
      console.log('🔄 Clearing state...');
      setToken(null);
      setUser(null);
      setShowTokenExpiredModal(false);
      
      console.log('✅ State cleared successfully');
      console.log('🎉 Logout completed successfully');
      
      // Verify storage is cleared
      const verifyToken = await storage.getItem('token');
      const verifyUser = await storage.getItem('user');
      console.log('🔍 Verify - token:', verifyToken);
      console.log('🔍 Verify - user:', verifyUser);
      
    } catch (error) {
      console.error('❌ Error during logout:', error);
      // Force clear state even if storage fails
      setToken(null);
      setUser(null);
      setShowTokenExpiredModal(false);
      console.log('🔄 Force cleared state due to error');
    }
  };

  const handleTokenExpired = () => {
    setShowTokenExpiredModal(true);
  };

  const hideTokenExpiredModal = () => {
    setShowTokenExpiredModal(false);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading, showTokenExpiredModal, handleTokenExpired, hideTokenExpiredModal }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};