import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useAlert } from '../../contexts/AlertContext';
import { useTheme } from '../../contexts/ThemeContext';
import { apiService } from '../../services/api';
import AdminHeader from '../../components/AdminHeader';
import { Text } from '../../components/Text';
import { useThemeColor } from '../../hooks/use-theme-color';

export default function SettingsScreen() {
  const { user, token, logout } = useAuth();
  const { showAlert } = useAlert();
  const { isDark, setThemeMode } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [pemasokData, setPemasokData] = useState(null);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#94A3B8', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const primaryColor = useThemeColor({ light: '#6366F1', dark: '#818CF8' }, 'tint');
  const iconPkgBg = useThemeColor({ light: '#F1F5F9', dark: '#1E293B' }, 'surface');

  const handleThemeToggle = (value: boolean) => {
    setThemeMode(value ? 'dark' : 'light');
  };

  useEffect(() => {
    if (token && user) {
      loadPemasokData();
    }
  }, [token, user]);

  const loadPemasokData = async () => {
    try {
      const userId = typeof user.id === 'string' ? parseInt(user.id) : user.id;
      if (isNaN(userId)) {
        console.error('Invalid user ID:', user.id);
        return;
      }
      const data = await apiService.getPenitipByUserId(token, userId);
      setPemasokData(data);
    } catch (error) {
      console.error('Error loading pemasok data:', error);
      if (error.message?.includes('tidak ditemukan')) {
        console.log('Pemasok profile not found - user needs to create profile');
      }
    }
  };

  const handleLogout = () => {
    showAlert({
      title: 'Konfirmasi',
      message: 'Yakin ingin keluar?',
      type: 'warning',
      buttons: [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar', style: 'destructive', onPress: async () => {
            await logout();
            router.replace('/');
          }
        },
      ]
    });
  };

  const SettingRow = ({ icon, title, value, onToggle, toggle, onPress, color = textColor, isDestructive }: any) => (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: borderColor }]}
      onPress={onPress}
      disabled={toggle}
      activeOpacity={0.7}
    >
      <View style={[styles.iconBox, { backgroundColor: isDestructive ? (isDark ? '#450A0A' : '#FEF2F2') : iconPkgBg }]}>
        <Ionicons name={icon} size={20} color={isDestructive ? '#EF4444' : (color === textColor ? textColor : color)} />
      </View>
      <Text style={[styles.rowTitle, { color: isDestructive ? '#EF4444' : textColor }]}>{title}</Text>
      {toggle ? (
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: isDark ? '#334155' : '#CBD5E1', true: primaryColor }}
          thumbColor="#fff"
        />
      ) : (
        <Ionicons name="chevron-forward" size={16} color={textSubduedColor} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader title="Pengaturan" borderBottom={true} />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header - Minimalis */}
        <View style={styles.profileHeader}>
          <View style={[styles.avatarLarge, { backgroundColor: isDark ? '#1E293B' : '#EEF2FF', borderColor }]}>
            <Ionicons name="person" size={40} color={primaryColor} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.nameText, { color: textColor }]}>{pemasokData?.nama || 'Pemasok'}</Text>
            <Text style={[styles.emailText, { color: textSubduedColor }]}>{pemasokData?.no_telpon || '-'}</Text>
          </View>
        </View>

        {/* List Pengaturan */}
        <View style={styles.listSection}>
          <Text style={[styles.sectionHeader, { color: textSubduedColor }]}>PREFERENSI</Text>
          <SettingRow
            icon="notifications-outline"
            title="Notifikasi Sistem"
            toggle
            value={notificationsEnabled}
            onToggle={setNotificationsEnabled}
          />
          <SettingRow
            icon="moon-outline"
            title="Mode Gelap"
            toggle
            value={isDark}
            onToggle={handleThemeToggle}
          />
        </View>

        <View style={styles.listSection}>
          <Text style={[styles.sectionHeader, { color: textSubduedColor }]}>LAINNYA</Text>
          <SettingRow icon="help-circle-outline" title="Bantuan" onPress={() => router.push('/pemasok/faq')} />
          <SettingRow icon="information-circle-outline" title="Tentang Aplikasi" onPress={() => router.push('/pemasok/about-app')} />
          <SettingRow
            icon="log-out-outline"
            title="Keluar dari Akun"
            isDestructive
            onPress={handleLogout}
          />
        </View>

        <Text style={[styles.footerText, { color: textSubduedColor }]}>Build Version 1.0.0 Stable</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    marginTop: 10,
  },
  avatarLarge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  avatarInitial: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  nameText: {
    fontSize: 18,
    fontWeight: '700',
  },
  emailText: {
    fontSize: 13,
    marginTop: 2,
  },
  listSection: {
    marginTop: 25,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 10,
    marginLeft: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  rowTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  footerText: {
    textAlign: 'center',
    fontSize: 11,
    marginVertical: 30,
  }
});
