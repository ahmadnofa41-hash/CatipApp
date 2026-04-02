import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
  StatusBar,
  RefreshControl,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useThemeColor } from "../../hooks/use-theme-color";
import { apiService } from "../../services/api";
import AdminHeader from "../../components/AdminHeader";
import { Text } from "../../components/Text";
import { SkeletonLaporan } from "../../components/SkeletonLoader";
import EmptyState from '../../components/EmptyState';
import { generateCSV, exportToCSV, formatDate } from "../../utils/exportUtils";

export default function LaporanScreen() {
  const { token, user } = useAuth();
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("statistik");
  
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const tabBg = useThemeColor({ light: '#F1F5F9', dark: '#1E293B' }, 'surfaceSubdued');
  const cardBg = useThemeColor({}, 'surface');
  const [rawData, setRawData] = useState<{
    transaksi: any[];
    pelanggan: any[];
  }>({
    transaksi: [],
    pelanggan: [],
  });
  const [stats, setStats] = useState({
    totalTransaksi: 0,
    totalPendapatan: 0,
    totalPelanggan: 0,
    transaksiHariIni: 0,
    pendapatanHariIni: 0,
    pelangganTerbaik: [] as { name: string; count: number }[],
  });

  useEffect(() => {
    loadLaporanData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLaporanData();
    setRefreshing(false);
  };

  const loadLaporanData = async () => {
    try {
      if (!token) return;
      setLoading(true);

      const userId = typeof user.id === 'string' ? parseInt(user.id) : user.id;
      if (isNaN(userId)) {
        console.error('Invalid user ID:', user.id);
        return;
      }
      const pemasokData = await apiService.getPenitipByUserId(token, userId);
      if (!pemasokData?.id_penitip) {
        setLoading(false);
        return;
      }

      const results = await Promise.allSettled([
        apiService.getAllTransaksi(token),
        apiService.getAllPelanggan(token),
      ]);

      const allTransaksi = results[0].status === "fulfilled" ? results[0].value : [];
      const allPelanggan = results[1].status === "fulfilled" ? results[1].value : [];

      // Filter data by pemasok_id
      const transaksi = allTransaksi.filter((t: any) => t.pemasok_id === pemasokData.id_penitip);
      const pelanggan = allPelanggan.filter((p: any) => p.id_penitip === pemasokData.id_penitip);

      console.log('📊 Laporan Debug:', {
        pemasokId: pemasokData.id_penitip,
        allTransaksi: allTransaksi.length,
        filteredTransaksi: transaksi.length,
        allPelanggan: allPelanggan.length,
        filteredPelanggan: pelanggan.length,
        samplePelanggan: pelanggan.slice(0, 2).map(p => ({ id: p.id_pelanggan, nama: p.nama, id_penitip: p.id_penitip })),
        sampleTransaksi: transaksi.slice(0, 2).map(t => ({ id: t.id_transaksi, pelanggan_id: t.pelanggan_id, pelanggan_nama: t.pelanggan_nama }))
      });

      // Simpan raw data untuk export
      setRawData({ transaksi, pelanggan });

      // Filter transaksi hari ini
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const transaksiHariIni = transaksi.filter((t: any) => {
        const tglTransaksi = new Date(t.tgl_transaksi || t.created_at);
        tglTransaksi.setHours(0, 0, 0, 0);
        return tglTransaksi.getTime() === today.getTime();
      });

      // Hitung total pendapatan
      const totalPendapatan = transaksi.reduce(
        (sum: number, t: any) => sum + (parseFloat(t.nominal) || 0),
        0,
      );
      const pendapatanHariIni = transaksiHariIni.reduce(
        (sum: number, t: any) => sum + (parseFloat(t.nominal) || 0),
        0,
      );

      // Analisis pelanggan terbaik berdasarkan jumlah transaksi - menggunakan nama langsung dari transaksi
      const pelangganTransaksiCount: Record<string, { count: number; name: string }> = {};
      transaksi.forEach((t: any) => {
        const pelangganId = t.pelanggan_id;
        const pelangganNama = t.pelanggan_nama || t.nama_pelanggan || `Pelanggan #${pelangganId}`;
        if (pelangganId) {
          if (!pelangganTransaksiCount[pelangganId]) {
            pelangganTransaksiCount[pelangganId] = { count: 0, name: pelangganNama };
          }
          pelangganTransaksiCount[pelangganId].count += 1;
        }
      });

      console.log('📊 Pelanggan Transaksi Count (v2):', pelangganTransaksiCount);

      const pelangganTerbaik = Object.values(pelangganTransaksiCount)
        .sort((a, b) => b.count - a.count)
        .slice(0, 3)
        .map(item => ({ name: item.name, count: item.count }));

      console.log('🏆 Pelanggan Terbaik Result (v2):', pelangganTerbaik);

      setStats({
        totalTransaksi: transaksi.length,
        totalPendapatan,
        totalPelanggan: pelanggan.length,
        transaksiHariIni: transaksiHariIni.length,
        pendapatanHariIni,
        pelangganTerbaik,
      });
    } catch (error) {
      console.error("Error loading laporan data:", error);
      Alert.alert("Error", "Gagal memuat data laporan");
    } finally {
      setLoading(false);
    }
  };

  // ====== EXPORT FUNCTIONS ======

  const handleExportTransaksi = async () => {
    if (exporting) return;
    setExporting("transaksi");
    try {
      const headers = ["No", "ID", "Tanggal", "Pelanggan", "Nominal", "Status"];
      const rows = rawData.transaksi.map((t: any, i: number) => [
        i + 1,
        t.id_transaksi,
        formatDate(t.tgl_transaksi || t.created_at),
        t.pelanggan_nama || t.nama_pelanggan || "-",
        t.nominal || 0,
        t.status || "-",
      ]);
      const csv = generateCSV(headers, rows);
      const dateStr = new Date().toISOString().split("T")[0];
      await exportToCSV(`Laporan_Transaksi_Pemasok_${dateStr}.csv`, csv);
    } catch (error) {
      console.error("Export transaksi error:", error);
    } finally {
      setExporting(null);
    }
  };

  const handleExportPelanggan = async () => {
    if (exporting) return;
    setExporting("pelanggan");
    try {
      const headers = ["No", "ID", "Nama", "No Telpon", "Alamat", "Status"];
      const rows = rawData.pelanggan.map((p: any, i: number) => [
        i + 1,
        p.id_pelanggan,
        p.nama || "-",
        p.no_telpon || "-",
        p.alamat || "-",
        p.status || "-",
      ]);
      const csv = generateCSV(headers, rows);
      const dateStr = new Date().toISOString().split("T")[0];
      await exportToCSV(`Data_Pelanggan_Pemasok_${dateStr}.csv`, csv);
    } catch (error) {
      console.error("Export pelanggan error:", error);
    } finally {
      setExporting(null);
    }
  };

  const SummaryCard = ({ title, value, icon, color }: any) => (
    <View style={[styles.summaryCard, { backgroundColor: cardBg, borderColor }]}>
      <View style={[styles.iconBadge, { backgroundColor: color + "15" }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="body2" style={[styles.summaryLabel, { color: textSubduedColor }]}>
          {title}
        </Text>
        <Text variant="h6" style={[styles.summaryValue, { color: textColor }]}>
          {value}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <AdminHeader title="Laporan" borderBottom={true} />

      {loading ? (
        <SkeletonLaporan />
      ) : (
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} colors={[primaryColor]} />
          }
        >
          {/* Tab Switcher */}
          <View style={[styles.tabContainer, { backgroundColor: tabBg }]}>
            <TouchableOpacity
              style={[
                styles.tab,
                activeTab === "statistik" && [styles.activeTab, { backgroundColor: primaryColor }],
              ]}
              onPress={() => setActiveTab("statistik")}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: textSubduedColor },
                  activeTab === "statistik" && styles.activeTabText,
                ]}
              >
                Statistik
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === "analisis" && [styles.activeTab, { backgroundColor: primaryColor }]]}
              onPress={() => setActiveTab("analisis")}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: textSubduedColor },
                  activeTab === "analisis" && styles.activeTabText,
                ]}
              >
                Analisis
              </Text>
            </TouchableOpacity>
          </View>

          {activeTab === "statistik" ? (
            <View style={styles.content}>
              {/* Highlight Utama */}
              <View style={[styles.mainCard, { backgroundColor: primaryColor }]}>
                <View>
                  <Text style={styles.mainCardLabel}>Pendapatan Hari Ini</Text>
                  <Text style={styles.mainCardValue}>
                    Rp {stats.pendapatanHariIni.toLocaleString()}
                  </Text>
                  <View style={styles.mainCardFooter}>
                    <Ionicons name="trending-up" size={16} color="#A5D6A7" />
                    <Text style={styles.mainCardSub}>
                      {" "}
                      {stats.transaksiHariIni} Transaksi Baru
                    </Text>
                  </View>
                </View>
                <View style={styles.mainCardIcon}>
                  <Ionicons
                    name="wallet"
                    size={40}
                    color="rgba(255,255,255,0.3)"
                  />
                </View>
              </View>

              {/* Grid Overview */}
              <Text variant="h6" style={[styles.sectionTitle, { color: textColor }]}>
                Ringkasan Data
              </Text>
              <View style={styles.gridContainer}>
                <SummaryCard
                  title="Pelanggan"
                  value={stats.totalPelanggan}
                  icon="people"
                  color="#9C27B0"
                />
                <SummaryCard
                  title="Transaksi"
                  value={stats.totalTransaksi}
                  icon="receipt"
                  color="#2196F3"
                />
              </View>

              {/* Export Actions */}
              <Text
                variant="h6"
                style={[styles.sectionTitle, { marginTop: 20, color: textColor }]}
              >
                Unduh Laporan
              </Text>
              <View style={[styles.exportList, { backgroundColor: cardBg, borderColor }]}>
                <TouchableOpacity
                  style={[styles.exportItem, { borderBottomColor: borderColor }]}
                  onPress={handleExportTransaksi}
                  disabled={!!exporting}
                >
                  <View
                    style={[
                      styles.exportIconBox,
                      { backgroundColor: isDark ? '#1E3A8A20' : '#E3F2FD' },
                    ]}
                  >
                    <Ionicons name="document-text" size={20} color={primaryColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.exportTitle, { color: textColor }]}>Laporan Transaksi</Text>
                    <Text style={[styles.exportSub, { color: textSubduedColor }]}>
                      Format CSV • Data Transaksi Saya
                    </Text>
                  </View>
                  {exporting === "transaksi" ? (
                    <ActivityIndicator size="small" color={primaryColor} />
                  ) : (
                    <Ionicons name="download-outline" size={20} color={textSubduedColor} />
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.exportItem, { borderBottomWidth: 0 }]}
                  onPress={handleExportPelanggan}
                  disabled={!!exporting}
                >
                  <View
                    style={[
                      styles.exportIconBox,
                      { backgroundColor: isDark ? '#064E3B20' : '#E8F5E9' },
                    ]}
                  >
                    <Ionicons name="people" size={20} color="#4CAF50" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.exportTitle, { color: textColor }]}>Data Pelanggan</Text>
                    <Text style={[styles.exportSub, { color: textSubduedColor }]}>
                      Format CSV • Pelanggan Saya
                    </Text>
                  </View>
                  {exporting === "pelanggan" ? (
                    <ActivityIndicator size="small" color="#4CAF50" />
                  ) : (
                    <Ionicons name="download-outline" size={20} color={textSubduedColor} />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.content}>
              {/* Pelanggan Terbaik */}
              <Text variant="h6" style={[styles.sectionTitle, { color: textColor }]}>
                Analisis Pelanggan Terbaik
              </Text>
              {stats.pelangganTerbaik.length > 0 ? (
                <View style={[styles.rankingContainer, { backgroundColor: cardBg, borderColor }]}>
                  {stats.pelangganTerbaik.map((item, i) => {
                    const colors = ["#1976D2", "#4CAF50", "#FF9800"];
                    const icons: any[] = ["trophy", "medal", "ribbon"];

                    return (
                      <View
                        key={i}
                        style={[
                          styles.rankingItem,
                          i !== stats.pelangganTerbaik.length - 1 &&
                          [styles.borderBottom, { borderBottomColor: borderColor }],
                        ]}
                      >
                        <View
                          style={[
                            styles.rankingIcon,
                            { backgroundColor: colors[i] + "15" },
                          ]}
                        >
                          <Ionicons
                            name={icons[i]}
                            size={18}
                            color={colors[i]}
                          />
                        </View>
                        <View style={{ flex: 1, marginLeft: 12 }}>
                          <Text style={[styles.rankingName, { color: textColor }]}>{item.name}</Text>
                          <Text style={[styles.rankingCount, { color: textSubduedColor }]}>
                            {item.count} Transaksi
                          </Text>
                        </View>
                        <Text style={[styles.rankingPos, { color: textSubduedColor }]}>#{i + 1}</Text>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <EmptyState
                  icon="bar-chart-outline"
                  title="Belum ada data transaksi"
                  subtitle="Mulai bertransaksi untuk melihat analisis pelanggan terbaik"
                />
              )}

              {/* Info Section */}
              <View style={[styles.insightBox, { backgroundColor: isDark ? '#1E3A8A20' : '#F0F7FF', borderColor: isDark ? '#1E40AF' : '#BBDEFB' }]}>
                <Ionicons name="information-circle" size={24} color={primaryColor} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.insightTitle, { color: isDark ? primaryColor : '#0D47A1' }]}>Informasi</Text>
                  <Text style={[styles.insightText, { color: isDark ? textColor : '#1565C0' }]}>
                    Data menampilkan pelanggan dengan transaksi terbanyak.
                    Gunakan informasi ini untuk membangun hubungan yang lebih baik
                    dengan pelanggan aktif Anda.
                  </Text>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  tabContainer: {
    flexDirection: "row",
    borderRadius: 15,
    padding: 5,
    margin: 20,
    height: Platform.OS === 'android' ? 58 : 48
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", borderRadius: 12 },
  activeTab: {},
  tabText: { fontSize: 13, fontWeight: "700" },
  activeTabText: { color: "#ffffff" },
  content: { paddingHorizontal: 20, paddingBottom: 30 },
  sectionTitle: { marginBottom: 16, fontWeight: "700" },

  // Main Card Styles
  mainCard: {
    padding: 24,
    borderRadius: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
    elevation: 4,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  mainCardLabel: { color: "rgba(255,255,255,0.7)", fontSize: 14 },
  mainCardValue: {
    color: "#FFF",
    fontSize: 26,
    fontWeight: "bold",
    marginVertical: 12,
  },
  mainCardFooter: { flexDirection: "row", alignItems: "center" },
  mainCardSub: { color: "#FFF", fontSize: 12, fontWeight: "500" },
  mainCardIcon: { opacity: 0.8 },

  // Grid Styles
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  summaryCard: {
    width: "48%",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
  },
  iconBadge: { padding: 10, borderRadius: 12 },
  summaryLabel: { fontSize: 12, marginBottom: 2 },
  summaryValue: { fontSize: 18, fontWeight: "700" },

  // Export List Styles
  exportList: {
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
  },
  exportItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  exportIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  exportTitle: { fontSize: 14, fontWeight: "600" },
  exportSub: { fontSize: 12 },

  // Analisis Styles
  rankingContainer: {
    borderRadius: 16,
    borderWidth: 1,
  },
  rankingItem: { flexDirection: "row", alignItems: "center", padding: 16 },
  borderBottom: { borderBottomWidth: 1 },
  rankingIcon: { padding: 8, borderRadius: 8 },
  rankingName: { fontSize: 14, fontWeight: "600" },
  rankingCount: { fontSize: 12 },
  rankingPos: { fontSize: 14, fontWeight: "bold" },

  insightBox: {
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    flexDirection: "row",
    gap: 15,
    alignItems: "flex-start",
    borderWidth: 1,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 2,
  },
  insightText: { fontSize: 13, lineHeight: 18 },
});
