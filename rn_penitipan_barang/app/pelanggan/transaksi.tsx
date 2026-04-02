import React, { useState, useEffect } from "react";
import {
  View,
  FlatList,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  RefreshControl,
  useColorScheme,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { useAlert } from "../../contexts/AlertContext";
import { apiService } from "../../services/api";
import AdminHeader from "../../components/AdminHeader";
import { SkeletonRequestCard } from "../../components/SkeletonLoader";
import EmptyState from '../../components/EmptyState';
import { useThemeColor } from "../../hooks/use-theme-color";
import { Text } from "../../components/Text";

export default function TransaksiScreen() {
  const { token, user } = useAuth();
  const { showAlert } = useAlert();
  const [transaksi, setTransaksi] = useState([]);
  const [filteredTransaksi, setFilteredTransaksi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("Semua");
  const [groupedTransaksi, setGroupedTransaksi] = useState([]);
  const [pelangganId, setPelangganId] = useState(null);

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
  const chevronBgColor = useThemeColor({ light: '#E3F2FD', dark: '#2D3748' }, 'surfaceSubdued');

  useEffect(() => {
    loadPelangganAndTransaksi();
  }, []);

  useEffect(() => {
    filterTransaksi();
  }, [selectedStatus, transaksi]);

  const filterTransaksi = () => {
    if (selectedStatus === "Semua") {
      setFilteredTransaksi(transaksi);
    } else {
      const statusMap = {
        "Belum Diantar": "belum_diantar",
        "Dalam Perjalanan": "dalam_perjalanan",
        "Menunggu Bayar": "unpaid",
        "Selesai": "paid"
      };
      const filtered = transaksi.filter(item => {
        if (selectedStatus === "Menunggu Bayar") {
          return item.status_pengantaran === "selesai" && item.status === "unpaid";
        }
        if (selectedStatus === "Selesai") {
          return item.status === "paid";
        }
        return item.status_pengantaran === statusMap[selectedStatus];
      });
      setFilteredTransaksi(filtered);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      if (token) {
        loadPelangganAndTransaksi();
      }
    }, [token])
  );

  const loadPelangganAndTransaksi = async () => {
    try {
      if (!user?.id) return;
      const userId = typeof user.id === 'string' ? parseInt(user.id) : user.id;
      if (isNaN(userId)) {
        console.error('Invalid user ID:', user.id);
        return;
      }
      const pelangganData = await apiService.getPelangganByUserId(token, userId);
      setPelangganId(pelangganData.id_pelanggan);
      await loadTransaksi(pelangganData.id_pelanggan);
    } catch (error) {
      showAlert({ title: "Error", message: "Gagal memuat data", type: "error" });
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPelangganAndTransaksi();
    setRefreshing(false);
  };

  const loadTransaksi = async (pelangganIdParam) => {
    try {
      if (!token) return;
      setLoading(true);
      const transaksiData = await apiService.getAllTransaksi(token);
      const filteredData = transaksiData.filter(t => t.pelanggan_id === pelangganIdParam);
      setTransaksi(filteredData);
      setFilteredTransaksi(filteredData);
      groupTransaksiByMonth(filteredData);
    } catch (error) {
      showAlert({ title: "Error", message: "Gagal memuat data transaksi", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const groupTransaksiByMonth = (data) => {
    const grouped = data.reduce((acc, item) => {
      const date = new Date(item.tgl_transaksi);
      const monthYear = date.toLocaleDateString("id-ID", { month: "long", year: "numeric" });

      if (!acc[monthYear]) {
        acc[monthYear] = {
          title: monthYear,
          total: 0,
          data: []
        };
      }

      acc[monthYear].data.push(item);
      acc[monthYear].total += Number(item.nominal) || 0;

      return acc;
    }, {});

    const groupedArray = Object.values(grouped).sort((a: any, b: any) =>
      new Date(b.data[0].tgl_transaksi).getTime() - new Date(a.data[0].tgl_transaksi).getTime()
    );

    setGroupedTransaksi(groupedArray);
  };

  useEffect(() => {
    groupTransaksiByMonth(filteredTransaksi);
  }, [filteredTransaksi]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatCurrency = (amount) => {
    if (!amount || isNaN(amount)) return "Rp0";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getStatusColor = (item) => {
    if (item.status_pengantaran === 'belum_diantar') return '#FF9800';
    if (item.status_pengantaran === 'dalam_perjalanan') return '#2196F3';
    if (item.status_pengantaran === 'selesai' && item.status === 'unpaid') return '#9C27B0';
    if (item.status === 'paid') return '#4CAF50';
    return '#2196F3';
  };

  const getStatusText = (item) => {
    if (item.status_pengantaran === 'belum_diantar') return 'BELUM DIANTAR';
    if (item.status_pengantaran === 'dalam_perjalanan') return 'DALAM PERJALANAN';
    if (item.status_pengantaran === 'selesai' && item.status === 'unpaid') return 'MENUNGGU BAYAR';
    if (item.status === 'paid') return 'SELESAI';
    return item.status?.toUpperCase() || 'PAID';
  };



  const renderTransaksi = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: surfaceColor, borderColor }]}
      onPress={() => router.push(`/pelanggan/transaksi-detail?transaksiId=${item.id_transaksi}`)}
      activeOpacity={0.9}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.cardDate, { color: textColor }]}>{formatDate(item.tgl_transaksi)}</Text>
        <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item)}15` }]}>
          <View style={[styles.statusDot, { backgroundColor: getStatusColor(item) }]} />
          <Text style={[styles.statusText, { color: getStatusColor(item) }]} numberOfLines={1} ellipsizeMode="tail">
            {getStatusText(item)}
          </Text>
        </View>
      </View>

      <View style={[styles.storeSection, { borderBottomColor: borderColor }]}>
        <View style={styles.storeRow}>
          <Ionicons name="storefront" size={16} color={primaryColor} />
          <Text style={[styles.storeName, { color: textColor }]}>{item.warung_nama || 'Toko Tidak Diketahui'}</Text>
        </View>
        <View style={styles.supplierRow}>
          <Text style={[styles.supplierLabel, { color: textSubduedColor }]}>Pemasok:</Text>
          <Text style={[styles.supplierValue, { color: textColor }]}>{item.pemasok_nama || '-'}</Text>
        </View>
      </View>



      <View style={styles.cardFooter}>
        <View>
          <Text style={[styles.totalPriceLabel, { color: textSubduedColor }]}>Total</Text>
          <Text style={[styles.totalPriceValue, { color: primaryColor }]}>
            {formatCurrency(item.nominal)}
          </Text>
        </View>
        <View style={[styles.detailAction, { backgroundColor: chevronBgColor }]}>
          <Ionicons name="chevron-forward" size={18} color={primaryColor} />
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderGroup = ({ item: group }) => (
    <View style={styles.groupContainer}>
      {group.data.map((item) => (
        <View key={item.id_transaksi}>
          {renderTransaksi({ item })}
        </View>
      ))}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader title="Transaksi" />

      <View style={[styles.filterContainer, { backgroundColor }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
        >
          {["Semua", "Belum Diantar", "Dalam Perjalanan", "Menunggu Bayar", "Selesai"].map((status) => (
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
          data={groupedTransaksi}
          renderItem={renderGroup}
          keyExtractor={(item, index) => index.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={primaryColor}
              colors={[primaryColor]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="card-outline"
              title="Belum ada transaksi"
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
    paddingTop: 16,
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
  categoryTabActive: {
  },
  categoryTabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  categoryTabTextActive: {
  },
  listContainer: { paddingHorizontal: 14 },
  groupContainer: { marginBottom: 8 },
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
    maxWidth: 150,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
    flexShrink: 0,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    flexShrink: 1,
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
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
    flex: 1,
    maxWidth: '48%',
  },
  infoValue: {
    fontSize: 11,
    fontWeight: '500',
    flexShrink: 1,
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
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { fontSize: 14, marginTop: 15 },
});