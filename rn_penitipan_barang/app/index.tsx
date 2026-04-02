import { useEffect } from 'react';
import { Redirect, router } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { View, ActivityIndicator, useColorScheme } from 'react-native';
import { useThemeColor } from '../hooks/use-theme-color';

export default function Index() {
  const { user, isLoading } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const backgroundColor = useThemeColor({}, 'background');
  const primaryColor = useThemeColor({ light: '#1976D2', dark: '#3B82F6' }, 'tint');

  useEffect(() => {
    console.log('Index useEffect - user:', user, 'isLoading:', isLoading);
    
    if (!isLoading) {
      if (user) {
        // User sudah login, redirect ke dashboard sesuai role
        console.log('User found, redirecting to dashboard for role:', user.role);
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
            console.log('Unknown role, redirecting to login');
            router.replace('/login');
        }
      } else {
        console.log('No user found, should redirect to login');
      }
    }
  }, [user, isLoading]);

  if (isLoading) {
    console.log('Still loading...');
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor }}>
        <ActivityIndicator size="large" color={primaryColor} />
      </View>
    );
  }

  if (!user) {
    console.log('No user, redirecting to login via Redirect');
    return <Redirect href="/login" />;
  }

  return null;
}