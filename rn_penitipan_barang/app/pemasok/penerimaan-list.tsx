import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, ScrollView, StyleSheet, RefreshControl, Text, FlatList } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useThemeColor } from '../../hooks/use-theme-color';
import { apiService } from '../../services/api';
import { Ionicons } from '@expo/vector-icons';
import AdminHeader from '../../components/AdminHeader';
import { SkeletonRequestCard } from '../../components/SkeletonLoader';
import EmptyState from '../../components/EmptyState';

export default function PenerimaanListScreen() {
  const { token, user } = useAuth();
  const { isDark } = useTheme();
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("Semua");
  const [pemasokId, setPemasokId] = useState(null);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const tabActiveBg = useThemeColor({ light: '#E3F2FD', dark: '#1E293B' }, 'surface');

  useFocusEffect(
    React.useCallback(() => {
      if (token) loadData();
    }, [token])
  );

  useEffect(() => {
    filterRequests();
  }, [selectedStatus, requests]);

  const filterRequests = () => {
    if (selectedStatus === "Semua") {
      setFilteredRequests(requests);
    } else {
      const statusMap = {
        "Pending": "pending",
        "Proses": "proses",
        "Dibatalkan": "dibatalkan",
        "Selesai": "selesai"
      };
      const filtered = requests.filter(item => item.status === statusMap[selectedStatus]);
      setFilteredRequests(filtered);
    }
  };

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Get pemasok ID first
      const userId = typeof user.id === 'string' ? parseInt(user.id) : user.id;
      if (isNaN(userId)) {
        console.error('Invalid user ID:', user.id);
        return;
      }
      const pemasokData = await apiService.getPenitipByUserId(token, userId);
      if (!pemasokData?.id_penitip) {
        console.error('Pemasok data not found');
        setIsLoading(false);
        return;
      }
      setPemasokId(pemasokData.id_penitip);
      
      // Get all request barang
      const data = await apiService.getAllRequestBarang(token);
      
      // Filter: only show requests from pelanggan that belong to this pemasok
      // and exclude draft status
      const filteredData = data.filter(item => 
        item.status !== 'draft' && item.id_penitip === pemasokData.id_penitip
      );
      
      setRequests(filteredData);
    } catch (error) {
      console.error("Error loading request-barang:", error);
      // Show user-friendly error message
      if (error.message.includes('SQL syntax')) {
        console.error('Backend database error - SQL syntax issue');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "draft": return "#9E9E9E";
      case "pending": return "#FF9800";
      case "proses": return "#2196F3";
      case "dibatalkan": return "#F44336";
      case "selesai": return "#4CAF50";
      default: return "#999";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "draft": return "Draft";
      case "pending": return "Menunggu";
      case "proses": return "Diproses";
      case "dibatalkan": return "Dibatalkan";
      case "selesai": return "Selesai";
      default: return status;
    }
  };

  const formatCurrency = (amount) => {
    if (!amount || isNaN(amount)) return "Rp0";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader title="Permintaan" showBackButton borderBottom={true} />

      <View style={[styles.filterContainer, { backgroundColor }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
        >
          {["Semua", "Pending", "Proses", "Dibatalkan", "Selesai"].map((status) => (
            <TouchableOpacity
              key={status}
              onPress={() => setSelectedStatus(status)}
              style={[
                styles.categoryTab,
                { backgroundColor: surfaceSubduedColor },
                selectedStatus === status && [styles.categoryTabActive, { backgroundColor: tabActiveBg }],
              ]}
            >
              <Text
                style={[
                  styles.categoryTabText,
                  { color: textSubduedColor },
                  selectedStatus === status && [styles.categoryTabTextActive, { color: primaryColor }],
                ]}
              >
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={styles.listContainer}>
          {[1, 2, 3, 4, 5].map((i) => <SkeletonRequestCard key={i} />)}
        </View>
      ) : (
        <FlatList
          data={filteredRequests}
          keyExtractor={(item) => item.id_request_barang.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} colors={[primaryColor]} />}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.card, { backgroundColor: surfaceColor, borderColor }]}
              onPress={() => router.push(`/pemasok/request-detail?id=${item.id_request_barang}`)}
              activeOpacity={0.9}
            >
              {/* Header: Date & Status */}
              <View style={styles.cardHeader}>
                <Text style={[styles.cardDate, { color: textColor }]}>{formatDate(item.created_at)}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '15' }]}>
                  <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
                  <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                    {getStatusText(item.status)}
                  </Text>
                </View>
              </View>

              {/* Store & Supplier Section */}
              <View style={[styles.storeSection, { borderBottomColor: borderColor }]}>
                <View style={styles.storeRow}>
                  <Ionicons name="storefront" size={16} color={primaryColor} />
                  <Text style={[styles.storeName, { color: textColor }]}>{item.nama_toko || "Toko Tidak Diketahui"}</Text>
                </View>
                <View style={styles.supplierRow}>
                  <Text style={[styles.supplierLabel, { color: textSubduedColor }]}>Pelanggan:</Text>
                  <Text style={[styles.supplierValue, { color: textSubduedColor }]}>{item.pelanggan_nama || "-"}</Text>
                </View>
              </View>

              {/* Logistics Info */}
              <View style={styles.cardInfo}>
                <View style={[styles.infoLabel, { backgroundColor: surfaceSubduedColor }]}>
                  <Ionicons name="calendar-outline" size={12} color={textSubduedColor} />
                  <Text style={[styles.infoValue, { color: textSubduedColor }]}>Req: {formatDate(item.tanggal_request)}</Text>
                </View>
                <View style={[styles.infoLabel, { backgroundColor: surfaceSubduedColor }]}>
                  <Ionicons name="send-outline" size={12} color={textSubduedColor} />
                  <Text style={[styles.infoValue, { color: textSubduedColor }]}>Kirim: {formatDate(item.tanggal_pengiriman_diinginkan)}</Text>
                </View>
              </View>

              {/* Items Summary */}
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

              {/* Footer: Price */}
              <View style={styles.cardFooter}>
                <View>
                  <Text style={[styles.totalPriceLabel, { color: textSubduedColor }]}>Total</Text>
                  <Text style={[styles.totalPriceValue, { color: primaryColor }]}>
                    {formatCurrency(
                      item.items?.reduce((sum, b) => sum + ((b.harga_estimasi || b.barang_harga || 0) * b.jumlah_dibutuhkan), 0) || 0
                    )}
                  </Text>
                </View>
                <View style={styles.detailAction}>
                  <Ionicons name="chevron-forward" size={18} color={primaryColor} />
                </View>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <EmptyState
              icon="document-text-outline"
              title="Belum ada permintaan barang"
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
    paddingTop: 15,
    paddingBottom: 13,
  },
  categories: {
    paddingHorizontal: 16,
  },
  categoryTab: {
    marginRight: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  categoryTabActive: {},
  categoryTabText: {
    fontSize: 13,
    fontWeight: "600",
  },
  categoryTabTextActive: {},

  listContainer: { paddingHorizontal: 14 },
  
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
    marginBottom: 16,
    gap: 12,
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
    fontSize: 16,
    fontWeight: '800',
  },
  detailAction: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
