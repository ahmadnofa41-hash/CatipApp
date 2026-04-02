import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { router } from 'expo-router';
import { useThemeColor } from '../../hooks/use-theme-color';

export default function HomeScreen() {
  const { user, token, isLoading } = useAuth();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const primaryColor = useThemeColor({ light: '#1976D2', dark: '#3B82F6' }, 'tint');

  useEffect(() => {
    checkAuthStatus();
  }, [user, token]);

  const checkAuthStatus = async () => {
    if (isLoading) {
      return;
    }

    if (!user || !token) {
      router.replace('/login');
      return;
    }

    // Redirect ke dashboard sesuai role
    switch (user.role) {
      case 'admin':
        router.replace('/admin/dashboard');
        break;
      case 'pemasok':
        router.replace('/pemasok/dashboard');
        break;
      case 'pelanggan':
        router.replace('/pelanggan/dashboard');
        break;
      default:
        setIsCheckingAuth(false);
    }
  };

  if (isLoading || isCheckingAuth) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor }]}>
        <ActivityIndicator size="large" color={primaryColor} />
        <Text style={[styles.loadingText, { color: textColor }]}>Memuat...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.errorContainer, { backgroundColor }]}>
      <Text style={[styles.errorText, { color: textColor }]}>Role tidak dikenali: {user?.role}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
});
