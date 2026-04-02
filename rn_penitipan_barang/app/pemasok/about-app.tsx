import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Image,
  Dimensions,
  StatusBar,
  useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AdminHeader from '../../components/AdminHeader';
import { Text } from '../../components/Text';
import { useThemeColor } from '../../hooks/use-theme-color';

const { width } = Dimensions.get('window');

export default function AboutAppScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#94A3B8', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const primaryColor = useThemeColor({ light: '#1E293B', dark: '#818CF8' }, 'tint');
  const cardBg = useThemeColor({ light: '#F8FAFC', dark: '#1E293B' }, 'surface');

  const InfoCard = ({ icon, label, value }: any) => (
    <View style={[styles.infoCard, { backgroundColor: cardBg }]}>
      <Ionicons name={icon} size={22} color={isDark ? primaryColor : '#1E293B'} />
      <View style={styles.infoTextContainer}>
        <Text style={[styles.infoLabel, { color: textSubduedColor }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: textColor }]}>{value}</Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <AdminHeader title="Tentang Aplikasi" borderBottom={true} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Hero Section */}
        <View style={[styles.heroSection, { backgroundColor }]}>
          <View style={[styles.logoWrapper, { backgroundColor: cardBg, borderColor }]}>
            <Image
              source={require('../../assets/images/logo-app.jpeg')}
              style={styles.logoImage}
              resizeMode="cover"
            />
          </View>
          <Text style={[styles.appName, { color: textColor }]}>Catip</Text>
          <View style={[styles.versionBadge, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
            <Text style={[styles.versionText, { color: textSubduedColor }]}>Versi 1.0.0</Text>
          </View>
        </View>

        {/* Vision & Description */}
        <View style={styles.section}>
          <Text style={[styles.sectionHeader, { color: textSubduedColor }]}>TENTANG APLIKASI</Text>
          <Text style={[styles.description, { color: isDark ? '#CBD5E1' : '#475569' }]}>
            Catip adalah solusi digital untuk mengelola penitipan barang di warung atau toko.
            Aplikasi ini membantu Anda mencatat, memantau, dan mengelola barang titipan
            dengan lebih mudah, cepat, dan terorganisir.
          </Text>
        </View>

        {/* Quick Info Grid */}
        <View style={styles.gridSection}>
          <InfoCard icon="calendar-outline" label="Rilis" value="Januari 2025" />
          <InfoCard icon="shield-checkmark-outline" label="Keamanan" value="Terjamin" />
          <InfoCard icon="people-outline" label="Pengguna" value="Multi-Role" />
          <InfoCard icon="phone-portrait-outline" label="Platform" value="Mobile" />
        </View>

        {/* Core Pillars / Features */}
        <View style={styles.section}>
          <Text style={[styles.sectionHeader, { color: textSubduedColor }]}>KEUNGGULAN</Text>
          <View style={styles.pillContainer}>
            {[
              { icon: 'flash', text: 'Mudah Digunakan' },
              { icon: 'lock-closed', text: 'Data Aman' },
              { icon: 'bar-chart', text: 'Laporan Lengkap' },
              { icon: 'people', text: 'Multi Pengguna' }
            ].map((item, index) => (
              <View key={index} style={[styles.featurePill, { backgroundColor, borderColor }]}>
                <Ionicons name={item.icon as any} size={14} color={textSubduedColor} />
                <Text style={[styles.pillText, { color: textSubduedColor }]}>{item.text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Tech Partner Info */}
        <View style={styles.section}>
          <View style={[styles.contactCard, { backgroundColor: isDark ? '#1E293B' : '#0F172A', borderColor, borderWidth: isDark ? 1 : 0 }]}>
            <View style={styles.contactHeader}>
              <Ionicons name="headset-outline" size={24} color="#FFF" />
              <Text style={styles.contactTitle}>Butuh Bantuan?</Text>
            </View>
            <Text style={[styles.contactBody, { color: isDark ? '#94A3B8' : '#94A3B8' }]}>
              Tim kami siap membantu Anda. Hubungi kami untuk pertanyaan, saran,
              atau bantuan teknis terkait penggunaan aplikasi.
            </Text>
            <Text style={styles.contactEmail}>support@catip.com</Text>
          </View>
        </View>

        {/* Bottom Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: textSubduedColor }]}>© 2025 Catip</Text>
          <Text style={[styles.footerSubtext, { color: isDark ? '#475569' : '#CBD5E1' }]}>Aplikasi Pencatatan Penitipan Barang</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroSection: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 30,
  },
  logoWrapper: {
    width: 110,
    height: 110,
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    elevation: 5,
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    marginTop: 20,
    letterSpacing: -0.5,
  },
  versionBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 8,
  },
  versionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: 24,
    marginTop: 32,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 16,
  },
  gridSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    marginTop: 24,
    justifyContent: 'space-between',
  },
  infoCard: {
    width: (width - 60) / 2,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  infoTextContainer: {
    marginLeft: 12,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  pillContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
    gap: 6,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  contactCard: {
    borderRadius: 20,
    padding: 24,
    elevation: 4,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  contactTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  contactBody: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 16,
  },
  contactEmail: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    marginTop: 50,
  },
  footerText: {
    fontSize: 13,
    fontWeight: '700',
  },
  footerSubtext: {
    fontSize: 12,
    marginTop: 4,
  },
  description: {
    fontSize: 15,
    lineHeight: 26,
    textAlign: 'left',
  },
});
