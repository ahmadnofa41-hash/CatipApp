import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, Platform, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useAlert } from '../../contexts/AlertContext';
import { useTheme } from '../../contexts/ThemeContext';
import { apiService } from '../../services/api';
import ActionSheet from '../../components/ActionSheet';
import AdminHeader from '../../components/AdminHeader';
import ErrorMessage from '../../components/ErrorMessage';
import SuccessMessage from '../../components/SuccessMessage';
import { SkeletonAdminCard } from '../../components/SkeletonLoader';
import EmptyState from '../../components/EmptyState';
import { useThemeColor } from '../../hooks/use-theme-color';

export default function PelangganScreen() {
  const [pelangganList, setPelangganList] = useState([]);
  const [filteredPelanggan, setFilteredPelanggan] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedPelanggan, setSelectedPelanggan] = useState(null);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [pemasokId, setPemasokId] = useState(null);

  const { isDark } = useTheme();

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const secondaryColor = useThemeColor({ light: '#1E88E5', dark: '#60A5FA' }, 'tint');
  const cardBg = useThemeColor({ light: '#FFFFFF', dark: '#1E293B' }, 'surface');
  const searchBg = useThemeColor({ light: '#FFFFFF', dark: '#1E293B' }, 'surface');
  const pillBg = useThemeColor({ light: '#F8FAFC', dark: '#0F172A' }, 'background');
  const { token, user } = useAuth();
  const { showAlert } = useAlert();

  useEffect(() => {
    loadPelanggan();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      if (token) {
        loadPelanggan();
      }
    }, [token])
  );

  useEffect(() => {
    filterPelanggan();
  }, [searchQuery, pelangganList]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPelanggan();
    setRefreshing(false);
  };

  const loadPelanggan = async () => {
    if (!token) return;

    try {
      setIsLoading(true);
      setErrorMessage('');

      // Get pemasok ID first
      const userId = typeof user.id === 'string' ? parseInt(user.id) : user.id;
      if (isNaN(userId)) {
        console.error('Invalid user ID:', user.id);
        return;
      }
      const pemasokData = await apiService.getPenitipByUserId(token, userId);
      if (!pemasokData?.id_penitip) {
        setErrorMessage('Data pemasok tidak ditemukan');
        setIsLoading(false);
        return;
      }
      setPemasokId(pemasokData.id_penitip);

      // Get all pelanggan and filter by pemasok_id
      const data = await apiService.getAllPelanggan(token);
      const filteredData = data.filter(pelanggan => pelanggan.id_penitip === pemasokData.id_penitip);
      setPelangganList(filteredData);
    } catch (error) {
      const message = error.message || 'Gagal memuat data pelanggan';
      setErrorMessage(message);
      console.error('Error loading pelanggan:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterPelanggan = () => {
    if (!searchQuery.trim()) {
      setFilteredPelanggan(pelangganList);
      return;
    }

    const filtered = pelangganList.filter(pelanggan =>
      pelanggan.nama?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pelanggan.no_telpon?.includes(searchQuery) ||
      (pelanggan.nama_toko && pelanggan.nama_toko.toLowerCase().includes(searchQuery.toLowerCase()))
    );
    setFilteredPelanggan(filtered);
  };

  const handleDelete = (pelanggan) => {
    showAlert({
      title: 'Konfirmasi',
      message: `Hapus pelanggan ${pelanggan.nama}?`,
      type: 'warning',
      buttons: [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              setErrorMessage('');
              await apiService.deletePelanggan(token, pelanggan.id_pelanggan);
              setSuccessMessage('Pelanggan berhasil dihapus');
              loadPelanggan();

              setTimeout(() => {
                setSuccessMessage('');
              }, 3000);
            } catch (error) {
              const message = error.message || 'Gagal menghapus pelanggan';
              setErrorMessage(message);
            }
          }
        }
      ]
    });
  };

  const handleMenuPress = (pelanggan) => {
    setSelectedPelanggan(pelanggan);
    setShowActionSheet(true);
  };

  const getActionSheetOptions = () => {
    if (!selectedPelanggan) return [];

    return [
      {
        title: 'Edit',
        icon: 'create',
        onPress: () => router.push(`/pemasok/edit-pelanggan?pelangganId=${selectedPelanggan.id_user}`)
      },
      {
        title: 'Delete',
        icon: 'trash',
        destructive: true,
        onPress: () => handleDelete(selectedPelanggan)
      }
    ];
  };

  const renderPelangganItem = ({ item }) => {
    const formatDate = (dateString) => {
      if (!dateString) return "-";
      return new Date(dateString).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    };

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: cardBg, borderColor }]}
        onPress={() => router.push(`/pemasok/pelanggan-detail?pelangganId=${item.id_user}`)}
        activeOpacity={0.9}
      >
        {/* Header: Store Name & Status */}
        <View style={styles.cardHeader}>
          <Text style={[styles.cardDate, { color: textColor }]}>{formatDate(new Date())}</Text>
          <View style={[styles.statusBadge, { backgroundColor: item.status === 'aktif' ? (isDark ? '#064E3B20' : '#4CAF5015') : (isDark ? '#45020220' : '#F4433615') }]}>
            <View style={[styles.statusDot, { backgroundColor: item.status === 'aktif' ? (isDark ? '#10B981' : '#4CAF50') : (isDark ? '#EF4444' : '#F44336') }]} />
            <Text style={[styles.statusText, { color: item.status === 'aktif' ? (isDark ? '#10B981' : '#4CAF50') : (isDark ? '#EF4444' : '#F44336') }]}>
              {item.status?.toUpperCase() || 'AKTIF'}
            </Text>
          </View>
        </View>

        {/* Store & Supplier Section */}
        <View style={[styles.storeSection, { borderBottomColor: borderColor }]}>
          <View style={styles.storeRow}>
            <Ionicons name="storefront" size={16} color={secondaryColor} />
            <Text style={[styles.storeName, { color: textColor }]}>{item.nama_toko || "Bukan Pemilik Warung"}</Text>
          </View>
          {item.alamat_toko && (
            <Text style={[styles.storeAddress, { color: textSubduedColor }]} numberOfLines={1}>
              {item.alamat_toko}
            </Text>
          )}
        </View>

        {/* Customer Info */}
        <View style={styles.customerSection}>
          <View style={styles.supplierRow}>
            <Text style={[styles.supplierLabel, { color: textSubduedColor }]}>Nama:</Text>
            <Text style={[styles.supplierValue, { color: isDark ? '#E2E8F0' : '#64748B' }]}>{item.nama || 'Nama tidak tersedia'}</Text>
          </View>
        </View>

        {/* Contact & Birth Info */}
        <View style={styles.cardInfo}>
          <View style={[styles.infoLabel, { backgroundColor: pillBg }]}>
            <Ionicons name="call-outline" size={12} color={textSubduedColor} />
            <Text style={[styles.infoValue, { color: textSubduedColor }]}>{item.no_telpon || '-'}</Text>
          </View>
          <View style={[styles.infoLabel, { backgroundColor: pillBg }]}>
            <Ionicons name="calendar-outline" size={12} color={textSubduedColor} />
            <Text style={[styles.infoValue, { color: textSubduedColor }]}>Lahir: {formatDate(item.tgl_lahir)}</Text>
          </View>
        </View>

        {/* Address Section */}
        <View style={[styles.cardBody, { borderColor }]}>
          <View style={styles.addressRow}>
            <Ionicons name="location" size={14} color={textSubduedColor} />
            <Text style={[styles.addressText, { color: textSubduedColor }]} numberOfLines={1}>
              {item.alamat || 'Alamat belum diatur'}
            </Text>
          </View>
        </View>

        {/* Footer: Supplier Info */}
        <View style={styles.cardFooter}>
          <View>
            <Text style={[styles.totalPriceLabel, { color: textSubduedColor }]}>Pemasok</Text>
            <Text style={[styles.totalPriceValue, { color: secondaryColor }]}>{item.pemasok_nama || 'Belum ada agen'}</Text>
          </View>
          <TouchableOpacity
            style={styles.moreButton}
            onPress={() => handleMenuPress(item)}
          >
            <Ionicons name="ellipsis-vertical" size={16} color={secondaryColor} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader
        title="Pelanggan"
        rightIcon="add-circle-outline"
        rightRoute="/pemasok/add-pelanggan"
        borderBottom={true}
      />

      {/* Search */}
      <View style={[styles.filterContainer, { backgroundColor }]}>
        <View style={[styles.searchContainer, { backgroundColor: searchBg, borderColor: isSearchFocused ? primaryColor : borderColor }]}>
          <Ionicons name="search" size={20} color={textSubduedColor} />
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            placeholder="Cari Pelanggan"
            placeholderTextColor={textSubduedColor}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
          />
        </View>
      </View>

      {/* Error Message */}
      <ErrorMessage message={errorMessage} visible={!!errorMessage} />

      {/* Success Message */}
      <SuccessMessage message={successMessage} visible={!!successMessage} />

      {/* Content Area */}
      {isLoading ? (
        <View style={styles.listContainer}>
          {[1, 2, 3, 4, 5].map((i) => <SkeletonAdminCard key={i} />)}
        </View>
      ) : (
        <FlatList
          data={filteredPelanggan}
          renderItem={renderPelangganItem}
          keyExtractor={(item) => item.id_pelanggan.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} colors={[primaryColor]} />
          }
          ListEmptyComponent={
            <EmptyState
              icon={errorMessage ? "alert-circle-outline" : "people-outline"}
              title={errorMessage ? "Terjadi kesalahan" : (searchQuery ? 'Pelanggan tidak ditemukan' : 'Belum ada pelanggan')}
              subtitle={errorMessage ? "Gagal memuat data pelanggan" : undefined}
              hasError={!!errorMessage}
              showRetryButton={!!errorMessage}
              onRetry={loadPelanggan}
            />
          }
        />
      )}

      <ActionSheet
        visible={showActionSheet}
        onClose={() => setShowActionSheet(false)}
        options={getActionSheetOptions()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterContainer: {
    paddingBottom: 0,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 13,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  searchContainerFocused: {},
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardDate: {
    fontSize: 13,
    fontWeight: '700',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  storeSection: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  storeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  storeName: {
    fontSize: 14,
    fontWeight: '600',
  },
  storeAddress: {
    fontSize: 12,
  },
  customerSection: {
    marginBottom: 8,
  },
  supplierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  supplierLabel: {
    fontSize: 12,
  },
  supplierValue: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  infoValue: {
    fontSize: 11,
    fontWeight: '500',
  },
  cardBody: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 12,
    marginBottom: 12,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  addressText: {
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalPriceLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  totalPriceValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  moreButton: {
    padding: 4,
  },
});