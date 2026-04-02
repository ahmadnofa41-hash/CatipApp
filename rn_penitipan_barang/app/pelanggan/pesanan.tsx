import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, FlatList, useColorScheme } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { apiService } from '../../services/api';
import AdminHeader from '../../components/AdminHeader';
import { Ionicons } from '@expo/vector-icons';
import { SkeletonRequestCard } from '../../components/SkeletonLoader';
import EmptyState from '../../components/EmptyState';
import { useThemeColor } from '../../hooks/use-theme-color';
import { Text } from '../../components/Text';

interface Pesanan {
  id: number;
  request_barang_id: number;
  pemasok_id: number;
  pelanggan_id: number;
  tanggal_pengantaran: string;
  status: 'pending' | 'dalam_perjalanan' | 'selesai' | 'dibatalkan';
  catatan: string | null;
  pemasok_nama?: string;
  items?: any[];
}

export default function PesananScreen() {
  const { token, user } = useAuth();
  const [pesanan, setPesanan] = useState<Pesanan[]>([]);
  const [filteredPesanan, setFilteredPesanan] = useState<Pesanan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('Semua');

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const tabActiveBg = useThemeColor({ light: '#E3F2FD', dark: '#1E293B' }, 'surface');
  const tabInactiveBg = useThemeColor({ light: '#F1F5F9', dark: '#1E293B' }, 'surfaceSubdued');

  useFocusEffect(
    React.useCallback(() => {
      if (token) loadPesanan();
    }, [token])
  );

  useEffect(() => {
    filterPesanan();
  }, [selectedStatus, pesanan]);

  const filterPesanan = () => {
    if (selectedStatus === 'Semua') {
      setFilteredPesanan(pesanan);
    } else {
      const statusMap = {
        'Menunggu': 'pending',
        'Berjalan': 'dalam_perjalanan',
        'Selesai': 'selesai'
      };
      const filtered = pesanan.filter(item => item.status === statusMap[selectedStatus]);
      setFilteredPesanan(filtered);
    }
  };

  const loadPesanan = async () => {
    try {
      if (!token || !user?.id) return;

      const userId = typeof user.id === 'string' ? parseInt(user.id) : user.id;
      if (isNaN(userId)) {
        console.error('Invalid user ID:', user.id);
        return;
      }
      const pelanggan = await apiService.getPelangganByUserId(token, userId);
      if (!pelanggan?.id) return;

      const data = await apiService.getPengantaranByPelanggan(token, pelanggan.id);
      setPesanan(data || []);
    } catch (error) {
      console.error('Error loading pesanan:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadPesanan();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#FF9800';
      case 'dalam_perjalanan': return '#2196F3';
      case 'selesai': return '#4CAF50';
      default: return '#757575';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Menunggu';
      case 'dalam_perjalanan': return 'Berjalan';
      case 'selesai': return 'Selesai';
      default: return status;
    }
  };

  const formatCurrency = (amount: number) => {
    if (!amount || isNaN(amount)) return 'Rp0';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader title="Pesanan" showBackButton onBackPress={() => router.back()} borderBottom={true} />

      <View style={[styles.filterContainer, { backgroundColor }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories}>
          {['Semua', 'Menunggu', 'Berjalan', 'Selesai'].map((status) => (
            <TouchableOpacity
              key={status}
              onPress={() => setSelectedStatus(status)}
              style={[
                styles.categoryTab,
                { backgroundColor: selectedStatus === status ? tabActiveBg : tabInactiveBg },
                selectedStatus === status && styles.categoryTabActive,
              ]}
            >
              <Text
                style={[
                  styles.categoryTabText,
                  { color: selectedStatus === status ? primaryColor : textSubduedColor },
                ]}
              >
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.listContainer}>
          {[1, 2, 3, 4, 5].map((i) => <SkeletonRequestCard key={i} />)}
        </View>
      ) : (
        <FlatList
          data={filteredPesanan}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.card, { backgroundColor: surfaceColor, borderColor }]}
              onPress={() => router.push(`/pelanggan/pesanan-detail?id=${item.id}`)}
              activeOpacity={0.8}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.cardDate, { color: textColor }]}>{formatDate(item.tanggal_pengantaran)}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '15' }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                    {getStatusLabel(item.status)}
                  </Text>
                </View>
              </View>

              {item.pemasok_nama && (
                <View style={[styles.cardInfo, { borderBottomColor: borderColor }]}>
                  <Text style={[styles.infoLabel, { color: textSubduedColor }]}>Pemasok:</Text>
                  <Text style={[styles.infoValue, { color: textColor }]}>{item.pemasok_nama}</Text>
                </View>
              )}

              <View style={[styles.cardBody, { borderColor }]}>
                {item.items?.slice(0, 1).map((barangItem, idx) => (
                  <Text key={idx} style={[styles.itemName, { color: textColor }]} numberOfLines={1}>
                    {barangItem.nama_barang}
                    <Text style={[styles.itemQty, { color: primaryColor }]}> ({barangItem.jumlah_dibutuhkan} unit)</Text>
                  </Text>
                ))}
                {item.items?.length > 1 && (
                  <Text style={[styles.moreItemsText, { color: textSubduedColor }]}>
                    +{item.items.length - 1} produk lainnya
                  </Text>
                )}
              </View>

              <View style={styles.cardFooter}>
                <View>
                  <Text style={[styles.totalPriceLabel, { color: textSubduedColor }]}>Total</Text>
                  <Text style={[styles.totalPriceValue, { color: primaryColor }]}>
                    {formatCurrency(
                      item.items?.reduce((sum, barangItem) =>
                        sum + ((barangItem.harga_estimasi || barangItem.harga || 0) * barangItem.jumlah_dibutuhkan), 0
                      ) || 0
                    )}
                  </Text>
                </View>
                <View style={[styles.detailAction, { backgroundColor: isDark ? '#1E293B' : '#E3F2FD' }]}>
                  <Ionicons name="chevron-forward" size={18} color={primaryColor} />
                </View>
              </View>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={primaryColor}
            colors={[primaryColor]}
          />}
          ListEmptyComponent={
            <EmptyState
              icon="cube-outline"
              title="Belum ada pesanan"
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
  categories: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  categoryTab: {
    marginRight: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  categoryTabActive: {
  },
  categoryTabText: {
    fontSize: 13,
    fontWeight: "600",
  },
  categoryTabTextActive: {
  },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 100 },
  emptyText: { fontSize: 14, color: '#999', marginTop: 15 },
  listContainer: { padding: 16 },
  card: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    shadowColor: "#000",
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
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  cardInfo: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 11,
    fontWeight: '600',
  },
  cardBody: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 12,
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
    alignItems: 'center',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
  },
  itemQty: {
    fontWeight: '700',
  },
  moreItemsText: {
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic',
  },
  totalPriceLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  totalPriceValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalItemsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  totalItemsText: {
    fontSize: 12,
    color: '#1E88E5',
    fontWeight: '600',
  },
  detailAction: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
