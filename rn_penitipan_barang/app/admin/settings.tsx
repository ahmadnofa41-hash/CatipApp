import React from 'react';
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
import AdminHeader from '../../components/AdminHeader';
import { Text } from '../../components/Text';
import { useThemeColor } from '../../hooks/use-theme-color';

export default function SettingsScreen() {
  const { logout } = useAuth();
  const { showAlert } = useAlert();
  const { isDark, setThemeMode, themeMode } = useTheme();

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#6366F1', dark: '#818CF8' }, 'tint');
  const errorColor = '#EF4444';
  const errorBgColor = isDark ? '#451A1A' : '#FEF2F2';

  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);

  const handleThemeToggle = (value: boolean) => {
    setThemeMode(value ? 'dark' : 'light');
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

  const SettingRow = ({ icon, title, value, onToggle, toggle, onPress, color = primaryColor, isDestructive }: any) => (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: borderColor }]}
      onPress={onPress}
      disabled={toggle}
      activeOpacity={0.7}
    >
      <View style={[styles.iconBox, { backgroundColor: isDestructive ? errorBgColor : surfaceSubduedColor }]}>
        <Ionicons name={icon} size={20} color={isDestructive ? errorColor : color} />
      </View>
      <Text style={[styles.rowTitle, { color: textColor }, isDestructive && { color: errorColor }]}>{title}</Text>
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
          <View style={[styles.avatarLarge, { backgroundColor: surfaceSubduedColor, borderColor }]}>
            <Ionicons name="person" size={40} color={primaryColor} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.nameText, { color: textColor }]}>Administrator</Text>
            <Text style={[styles.emailText, { color: textSubduedColor }]}>admin@catip.com</Text>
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
          <SettingRow icon="help-circle-outline" title="Bantuan" onPress={() => router.push('/admin/faq')} />
          <SettingRow icon="information-circle-outline" title="Tentang Aplikasi" onPress={() => router.push('/admin/about-app')} />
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
  editBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  editBtnText: {
    fontSize: 12,
    fontWeight: '600',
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
