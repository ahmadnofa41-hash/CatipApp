import React, { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  TextInput,
  FlatList,
  RefreshControl,
  useColorScheme,
  StyleSheet
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useAlert } from '../../contexts/AlertContext';
import { apiService, getImageUrl } from '../../services/api';
import { useThemeColor } from '../../hooks/use-theme-color';
import ActionSheet from '../../components/ActionSheet';
import AdminHeader from '../../components/AdminHeader';
import LoadingContent from '../../components/LoadingContent';
import { Text } from '../../components/Text';
import { SkeletonBarangGrid } from '../../components/SkeletonLoader';
import EmptyState from '../../components/EmptyState';

export default function BarangListScreen() {
  const { token } = useAuth();
  const { showAlert } = useAlert();
  const [barang, setBarang] = useState([]);
  const [filteredBarang, setFilteredBarang] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedBarang, setSelectedBarang] = useState(null);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#999', dark: '#64748B' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#FF5722', dark: '#FF7043' }, 'tint');
  const secondaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const menuButtonBg = useThemeColor({ light: 'rgba(255, 255, 255, 0.9)', dark: 'rgba(30, 41, 59, 0.9)' }, 'surface');
  const menuButtonIconColor = useThemeColor({ light: '#666', dark: '#94A3B8' }, 'text');
  const stockGoodBg = useThemeColor({ light: '#E8F5E8', dark: '#064E3B' }, 'surface');
  const stockGoodText = useThemeColor({ light: '#4CAF50', dark: '#34D399' }, 'text');
  const stockLowBg = useThemeColor({ light: '#FFF3E0', dark: '#78350F' }, 'surface');
  const stockLowText = useThemeColor({ light: '#FF9800', dark: '#FBBF24' }, 'text');
  const stockEmptyBg = useThemeColor({ light: '#FFEBEE', dark: '#7F1D1D' }, 'surface');
  const stockEmptyText = useThemeColor({ light: '#f44336', dark: '#F87171' }, 'text');

  const formatCurrency = (amount: number) => {
    const num = Number(amount) || 0;
    const formatted = num.toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `Rp${formatted}`;
  };

  useEffect(() => {
    loadBarang();
  }, []);

  useEffect(() => {
    filterBarang();
  }, [searchQuery, barang]);

  useFocusEffect(
    React.useCallback(() => {
      if (token) {
        loadBarang();
      }
    }, [token])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBarang();
    setRefreshing(false);
  };

  const loadBarang = async () => {
    try {
      if (!token) return;
      setLoading(true);
      const data = await apiService.getAllBarang(token);
      setBarang(data);
    } catch (error) {
      showAlert({ title: 'Error', message: 'Gagal memuat data barang', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const filterBarang = () => {
    if (!searchQuery.trim()) {
      setFilteredBarang(barang);
      return;
    }

    const filtered = barang.filter(item =>
      item.nama?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.kategori?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredBarang(filtered);
  };

  const handleBarangMenu = (item) => {
    setSelectedBarang(item);
    setShowActionSheet(true);
  };

  const getActionSheetOptions = () => {
    if (!selectedBarang) return [];

    return [
      {
        title: 'Edit',
        icon: 'create',
        onPress: () => handleEditBarang(selectedBarang)
      },
      {
        title: 'Delete',
        icon: 'trash',
        destructive: true,
        onPress: () => handleDeleteBarang(selectedBarang)
      }
    ];
  };

  const handleViewDetail = (item) => {
    router.push(`/admin/barang-detail?barangId=${item.id_barang}`);
  };

  const handleEditBarang = (item) => {
    router.push(`/admin/edit-barang?barangId=${item.id_barang}`);
  };

  const handleDeleteBarang = (item) => {
    showAlert({
      title: 'Konfirmasi Hapus',
      message: `Apakah Anda yakin ingin menghapus barang ${item.nama}?`,
      type: 'warning',
      buttons: [
        {
          text: 'Batal',
          style: 'cancel'
        },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => deleteBarang(item.id_barang)
        }
      ]
    });
  };

  const deleteBarang = async (barangId) => {
    try {
      setLoading(true);
      await apiService.deleteBarang(token, barangId);
      showAlert({ title: 'Berhasil', message: 'Barang berhasil dihapus', type: 'success' });
      loadBarang();
    } catch (error) {
      showAlert({ title: 'Error', message: error.message || 'Gagal menghapus barang', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const renderBarang = ({ item, index }) => {
    const isInactive = item.status === 'nonaktif';

    return (
      <TouchableOpacity
        style={[
          styles.productCard,
          { backgroundColor: surfaceColor, borderColor },
          index % 2 === 1 && styles.productCardRight,
          isInactive && { backgroundColor: isDark ? '#1E293B' : '#F5F5F5', opacity: 0.7 }
        ]}
        onPress={() => handleViewDetail(item)}
        activeOpacity={0.8}
      >
        <View style={[styles.imageContainer, { backgroundColor: surfaceSubduedColor }]}>
          {item.foto ? (
            <Image
              source={{ uri: getImageUrl(item.foto) }}
              style={[styles.productImage, isInactive && styles.productImageInactive]}
            />
          ) : (
            <View style={[styles.placeholderImage, isInactive && styles.placeholderImageInactive]}>
              <Ionicons name="cube-outline" size={40} color={isInactive ? "#bbb" : "#ccc"} />
            </View>
          )}

          {/* Status Badge */}
          {isInactive && (
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>Nonaktif</Text>
            </View>
          )}

          {/* Menu Button */}
          <TouchableOpacity
            style={[styles.menuButtonOverlay, { backgroundColor: menuButtonBg }]}
            onPress={(e) => {
              e.stopPropagation();
              handleBarangMenu(item);
            }}
          >
            <Ionicons name="ellipsis-horizontal" size={16} color={menuButtonIconColor} />
          </TouchableOpacity>
        </View>

        <View style={styles.productInfo}>
          <Text variant="body2" style={[styles.productName, { color: textColor }, isInactive && { color: textSubduedColor }]} numberOfLines={2}>
            {item.nama}
          </Text>

          <View style={styles.priceContainer}>
            <Text variant="body1" style={[styles.productPrice, { color: primaryColor }, isInactive && { color: textSubduedColor }]}>
              {formatCurrency(item.harga)}
            </Text>
          </View>

          <View style={styles.stockContainer}>
            <View style={[styles.stockBadge, {
              backgroundColor: item.stok > 10
                ? stockGoodBg
                : item.stok > 0
                  ? stockLowBg
                  : stockEmptyBg
            }]}>
              <Text variant="caption" style={[styles.stockText, {
                color: item.stok > 10
                  ? stockGoodText
                  : item.stok > 0
                    ? stockLowText
                    : stockEmptyText
              }]}>
                Stok: {item.stok}
              </Text>
            </View>
          </View>

          {item.kategori && (
            <Text variant="caption" style={[styles.categoryText, { color: textSubduedColor }]} numberOfLines={1}>
              {item.kategori}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader
        title="Barang"
        rightIcon="add-circle-outline"
        rightRoute="/admin/add-barang"
        borderBottom={true}
      />

      {/* Search */}
      <View style={[styles.filterContainer, { backgroundColor }]}>
        <View style={[styles.searchContainer, { backgroundColor: surfaceColor, borderColor }, isSearchFocused && { borderColor: secondaryColor }]}>
          <Ionicons name="search" size={20} color={textSubduedColor} />
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            placeholder="Cari Barang"
            placeholderTextColor={textSubduedColor}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
          />
        </View>
      </View>

      {/* Content */}
      {loading ? (
        <SkeletonBarangGrid />
      ) : (
        <FlatList
          data={filteredBarang}
          renderItem={renderBarang}
          keyExtractor={(item) => item.id_barang.toString()}
          numColumns={2}
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <EmptyState
              icon="cube-outline"
              title={searchQuery ? 'Barang tidak ditemukan' : 'Belum ada barang'}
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
  searchContainerFocused: {
    borderColor: '#2196F3',
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
  },
  productCard: {
    borderRadius: 20,
    marginBottom: 12,
    width: '48%',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 1,
  },
  productCardInactive: {
  },
  productCardRight: {
    marginLeft: '4%',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 140,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  productImageInactive: {
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderImageInactive: {
  },
  statusBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(244, 67, 54, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  menuButtonOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    borderRadius: 12,
    padding: 4,
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    marginBottom: 0,
    fontSize: 12,
  },
  priceContainer: {
    marginBottom: 4,
    marginTop: 0,
  },
  productPrice: {
    fontWeight: '600',
  },
  stockContainer: {
    marginBottom: 6,
  },
  stockBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  stockText: {
    fontSize: 10,
  },
  categoryText: {
    fontSize: 10,
  },
  textInactive: {
  },
});