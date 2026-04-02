import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useColorScheme } from '../hooks/use-color-scheme';
import { useSansSerifFont } from '../hooks/use-gg-sans-font';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { AlertProvider } from '../contexts/AlertContext';
import { ThemeProvider as CustomThemeProvider, useTheme } from '../contexts/ThemeContext';
import TokenExpiredModal from '../components/TokenExpiredModal';

function AppContent() {
  const { showTokenExpiredModal, hideTokenExpiredModal } = useAuth();
  const { isDark } = useTheme();
  const fontsLoaded = useSansSerifFont();
  return (
    <>
      <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{
          headerShown: false,
          animation: 'fade',
          animationDuration: 200
        }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="login" />
          <Stack.Screen name="forgot-password" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="admin" />
          <Stack.Screen name="pemasok/dashboard" />
          <Stack.Screen name="pelanggan/dashboard" />
          <Stack.Screen name="about" />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>

      <TokenExpiredModal
        visible={showTokenExpiredModal}
        onClose={hideTokenExpiredModal}
      />
    </>
  );
}

export const unstable_settings = {
  initialRouteName: 'index',
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <CustomThemeProvider>
          <AuthProvider>
            <AlertProvider>
              <AppContent />
            </AlertProvider>
          </AuthProvider>
        </CustomThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
