import React, { useState, useEffect } from 'react';
import { View, FlatList, TouchableOpacity, TextInput, Image, RefreshControl, StyleSheet, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { apiService, getImageUrl } from '../../services/api';
import AdminHeader from '../../components/AdminHeader';
import { Text } from '../../components/Text';
import { SkeletonBarangGrid } from '../../components/SkeletonLoader';
import EmptyState from '../../components/EmptyState';
import { useThemeColor } from '../../hooks/use-theme-color';

export default function PemasokBarangScreen() {
  const { token } = useAuth();
  const [barang, setBarang] = useState([]);
  const [filteredBarang, setFilteredBarang] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#94A3B8', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const cardBg = useThemeColor({ light: '#FFFFFF', dark: '#1E293B' }, 'surface');
  const searchBg = useThemeColor({ light: '#FFFFFF', dark: '#1E293B' }, 'surface');

  const formatCurrency = (amount) => {
    const num = Number(amount) || 0;
    return `Rp${num.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  useEffect(() => {
    loadBarang();
  }, []);

  useEffect(() => {
    filterBarang();
  }, [searchQuery, barang]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBarang();
    setRefreshing(false);
  };

  const loadBarang = async () => {
    try {
      setLoading(true);
      const data = await apiService.getAllBarang(token);
      setBarang(data);
    } catch (error) {
      console.error('Error loading barang:', error);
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

  const handleViewDetail = (item) => {
    router.push(`/pemasok/barang-detail?barangId=${item.id_barang}`);
  };

  const renderBarang = ({ item, index }) => {
    const isInactive = item.status === 'nonaktif';

    return (
      <TouchableOpacity
        style={[styles.productCard, { backgroundColor: cardBg, borderColor }, index % 2 === 1 && styles.productCardRight, isInactive && (isDark ? styles.productCardInactiveDark : styles.productCardInactive)]}
        onPress={() => handleViewDetail(item)}
        activeOpacity={0.8}
      >
        <View style={styles.imageContainer}>
          {item.foto ? (
            <Image source={{ uri: getImageUrl(item.foto) }} style={[styles.productImage, isInactive && styles.productImageInactive]} />
          ) : (
            <View style={[styles.placeholderImage, { backgroundColor: isDark ? '#1E293B' : '#f0f0f0' }, isInactive && styles.placeholderImageInactive]}>
              <Ionicons name="cube-outline" size={40} color={isInactive ? (isDark ? "#444" : "#bbb") : (isDark ? "#444" : "#ccc")} />
            </View>
          )}

          {isInactive && (
            <View style={[styles.statusBadge, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.9)' : 'rgba(244, 67, 54, 0.9)' }]}>
              <Text style={styles.statusBadgeText}>Nonaktif</Text>
            </View>
          )}
        </View>

        <View style={styles.productInfo}>
          <Text style={[styles.productName, { color: textColor }, isInactive && styles.textInactive]} numberOfLines={2}>
            {item.nama}
          </Text>

          <View style={styles.priceContainer}>
            <Text style={[styles.productPrice, isInactive && styles.textInactive]}>
              {formatCurrency(item.harga)}
            </Text>
          </View>

          <View style={styles.stockContainer}>
            <View style={[styles.stockBadge, {
              backgroundColor: item.stok > 10 ? (isDark ? '#064E3B' : '#E8F5E8') : item.stok > 0 ? (isDark ? '#451A03' : '#FFF3E0') : (isDark ? '#450A0A' : '#FFEBEE')
            }]}>
              <Text style={[styles.stockText, {
                color: item.stok > 10 ? (isDark ? '#34D399' : '#4CAF50') : item.stok > 0 ? (isDark ? '#FB923C' : '#FF9800') : (isDark ? '#F87171' : '#f44336')
              }]}>
                Stok: {item.stok}
              </Text>
            </View>
          </View>

          {item.kategori && (
            <Text style={[styles.categoryText, { color: textSubduedColor }, isInactive && styles.textInactive]} numberOfLines={1}>
              {item.kategori}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader title="Barang" showBackButton={true} onBackPress={() => router.back()} borderBottom={true} />

      <View style={[styles.filterContainer, { backgroundColor }]}>
        <View style={[styles.searchContainer, { backgroundColor: searchBg, borderColor: isSearchFocused ? primaryColor : borderColor }]}>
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
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} colors={[primaryColor]} />}
          ListEmptyComponent={
            <EmptyState
              icon="cube-outline"
              title={searchQuery ? 'Barang tidak ditemukan' : 'Belum ada barang'}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filterContainer: {
    paddingBottom: 0,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    paddingHorizontal: 16,
    marginVertical: 13,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  searchContainerFocused: {},
  searchInput: { flex: 1, marginLeft: 12, fontSize: 16 },
  listContainer: { paddingHorizontal: 16, paddingBottom: 20 },
  row: { justifyContent: 'space-between' },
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
  productCardInactive: { backgroundColor: '#F5F5F5', opacity: 0.7 },
  productCardInactiveDark: { backgroundColor: '#0F172A', opacity: 0.6 },
  productCardRight: { marginLeft: '4%' },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 140,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  productImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  productImageInactive: { opacity: 0.5 },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderImageInactive: {},
  statusBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  productInfo: { padding: 12 },
  productName: { marginBottom: 0, fontSize: 12 },
  priceContainer: { marginBottom: 4, marginTop: 0 },
  productPrice: { color: '#FF5722', fontWeight: '600' },
  stockContainer: { marginBottom: 6 },
  stockBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  stockText: { fontSize: 10 },
  categoryText: { fontSize: 10 },
  textInactive: { color: '#64748B' },
});
