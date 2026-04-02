import React, { useState, useEffect } from 'react';
import { View, ScrollView, Image, StyleSheet, SafeAreaView, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { apiService, getImageUrl } from '../../services/api';
import { Text } from '../../components/Text';
import AdminHeader from '../../components/AdminHeader';
import { SkeletonDetailPage } from '../../components/SkeletonLoader';
import { useThemeColor } from '../../hooks/use-theme-color';

export default function PemasokBarangDetailScreen() {
  const { id } = useLocalSearchParams();
  const { token } = useAuth();
  const [barang, setBarang] = useState(null);
  const [loading, setLoading] = useState(true);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const iconPkgBg = useThemeColor({ light: '#F1F5F9', dark: '#1E293B' }, 'surface');

  useEffect(() => {
    if (id && token) {
      loadBarangDetail();
    }
  }, [id, token]);

  const loadBarangDetail = async () => {
    try {
      setLoading(true);
      console.log('🔍 Loading barang detail for ID:', id);
      const data = await apiService.getBarangById(token, parseInt(id as string));
      console.log('✅ Barang data loaded:', data.nama);
      setBarang(data);
    } catch (error) {
      console.error('❌ Error loading barang:', error);
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    const num = Number(amount) || 0;
    return `Rp${num.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  if (loading || !barang) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <AdminHeader title="Detail Barang" showBackButton={true} onBackPress={() => router.back()} borderBottom={true} />
        <SkeletonDetailPage />
      </View>
    );
  }

  const imageUrl = getImageUrl(barang.foto);

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader title="Detail Barang" showBackButton={true} onBackPress={() => router.back()} />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.imageContainer, { backgroundColor: isDark ? '#1E293B' : '#F9FAFB' }]}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="cube-outline" size={80} color={textSubduedColor} />
            </View>
          )}
        </View>

        <View style={styles.contentBody}>
          <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>INFORMASI BARANG</Text>
          <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
            <DetailItem icon="pricetag-outline" label="Nama Barang" value={barang.nama || '-'} textColor={textColor} textSubduedColor={textSubduedColor} iconPkgBg={iconPkgBg} primaryColor={primaryColor} />
            <View style={[styles.lineDivider, { backgroundColor: borderColor }]} />
            <DetailItem icon="cash-outline" label="Harga" value={formatCurrency(barang.harga)} textColor={textColor} textSubduedColor={textSubduedColor} iconPkgBg={iconPkgBg} primaryColor={primaryColor} />
            <View style={[styles.lineDivider, { backgroundColor: borderColor }]} />
            <DetailItem icon="cube-outline" label="Stok" value={`${barang.stok} unit`} textColor={textColor} textSubduedColor={textSubduedColor} iconPkgBg={iconPkgBg} primaryColor={primaryColor} />
            <View style={[styles.lineDivider, { backgroundColor: borderColor }]} />
            <DetailItem icon="grid-outline" label="Kategori" value={barang.kategori || '-'} textColor={textColor} textSubduedColor={textSubduedColor} iconPkgBg={iconPkgBg} primaryColor={primaryColor} />
            <View style={[styles.lineDivider, { backgroundColor: borderColor }]} />

            <View style={styles.detailItemRow}>
              <View style={[styles.iconBackground, { backgroundColor: iconPkgBg }]}>
                <Ionicons name="shield-checkmark-outline" size={18} color={primaryColor} />
              </View>
              <View style={styles.detailTextContent}>
                <Text style={[styles.itemLabel, { color: textSubduedColor }]}>Status</Text>
                <View style={[styles.statusBadge, { backgroundColor: barang.status === 'aktif' ? (isDark ? '#064E3B' : '#ECFDF5') : (isDark ? '#450A0A' : '#FEF2F2') }]}>
                  <Text style={[styles.statusText, { color: barang.status === 'aktif' ? (isDark ? '#34D399' : '#059669') : (isDark ? '#F87171' : '#DC2626') }]}>
                    {barang.status?.toUpperCase() || 'AKTIF'}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {barang.deskripsi && (
            <>
              <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>DESKRIPSI</Text>
              <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
                <Text style={[styles.descriptionText, { color: isDark ? '#CBD5E1' : '#475569' }]}>{barang.deskripsi}</Text>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const DetailItem = ({ icon, label, value, textColor, textSubduedColor, iconPkgBg, primaryColor }: any) => (
  <View style={styles.detailItemRow}>
    <View style={[styles.iconBackground, { backgroundColor: iconPkgBg }]}>
      <Ionicons name={icon} size={18} color={primaryColor} />
    </View>
    <View style={styles.detailTextContent}>
      <Text style={[styles.itemLabel, { color: textSubduedColor }]}>{label}</Text>
      <Text style={[styles.itemValue, { color: textColor }]}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  imageContainer: { width: '100%', height: 300 },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },
  imagePlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  contentBody: { padding: 16, paddingTop: 20 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 4,
  },
  detailCard: {
    borderRadius: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  detailItemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  iconBackground: {
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  detailTextContent: { flex: 1 },
  itemLabel: { fontSize: 11, marginBottom: -1 },
  itemValue: { fontSize: 14, fontWeight: '600' },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  lineDivider: { height: 1 },
  descriptionText: { fontSize: 14, lineHeight: 22, paddingVertical: 12 },
});
