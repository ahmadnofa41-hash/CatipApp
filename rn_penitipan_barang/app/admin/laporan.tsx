import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
  StatusBar,
  RefreshControl,
  Platform,
  Image,
  useColorScheme,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { apiService, getImageUrl } from "../../services/api";
import AdminHeader from "../../components/AdminHeader";
import { Text } from "../../components/Text";
import { SkeletonLaporan } from "../../components/SkeletonLoader";
import { generateCSV, exportToCSV, formatCurrency, formatDate } from "../../utils/exportUtils";
import { useThemeColor } from "../../hooks/use-theme-color";

const { width } = Dimensions.get("window");

export default function LaporanScreen() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("statistik"); // statistik | analisis

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#1976D2', dark: '#3B82F6' }, 'tint');
  const errorColor = '#EF4444';
  const successColor = '#10B981';
  const warningColor = '#FF9800';
  const infoColor = '#2196F3';
  const purpleColor = '#9C27B0';
  const slateColor = '#607D8B';
  const [rawData, setRawData] = useState<{
    transaksi: any[];
    pemasok: any[];
    pelanggan: any[];
    barang: any[];
    requestBarang: any[];
  }>({
    transaksi: [],
    pemasok: [],
    pelanggan: [],
    barang: [],
    requestBarang: [],
  });
  const [stats, setStats] = useState({
    totalTransaksi: 0,
    totalPendapatan: 0,
    totalPemasok: 0,
    totalPelanggan: 0,
    totalBarang: 0,
    transaksiHariIni: 0,
    pendapatanHariIni: 0,
    barangTerpopuler: [] as { name: string; count: number; foto?: string }[],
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

      const results = await Promise.allSettled([
        apiService.getAllTransaksi(token),
        apiService.getAllPemasok(token),
        apiService.getAllPelanggan(token),
        apiService.getAllBarang(token),
        apiService.getAllRequestBarang(token),
      ]);

      const transaksi =
        results[0].status === "fulfilled" ? results[0].value : [];
      const pemasok = results[1].status === "fulfilled" ? results[1].value : [];
      const pelanggan =
        results[2].status === "fulfilled" ? results[2].value : [];
      const barang = results[3].status === "fulfilled" ? results[3].value : [];
      const requestBarang =
        results[4].status === "fulfilled" ? results[4].value : [];

      // Simpan raw data untuk export
      setRawData({ transaksi, pemasok, pelanggan, barang, requestBarang });

      // Filter transaksi hari ini
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const transaksiHariIni = transaksi.filter((t: any) => {
        const tglTransaksi = new Date(t.tgl_transaksi || t.created_at);
        tglTransaksi.setHours(0, 0, 0, 0);
        return tglTransaksi.getTime() === today.getTime();
      });

      // Hitung total pendapatan (gunakan field 'nominal' sesuai backend)
      const totalPendapatan = transaksi.reduce(
        (sum: number, t: any) => sum + (parseFloat(t.nominal) || 0),
        0,
      );
      const pendapatanHariIni = transaksiHariIni.reduce(
        (sum: number, t: any) => sum + (parseFloat(t.nominal) || 0),
        0,
      );

      // Analisis barang yang paling banyak direquest
      const barangRequestCount: Record<string, { count: number; foto?: string }> = {};
      requestBarang.forEach((req: any) => {
        // Handle nested items structure
        if (req.items && Array.isArray(req.items)) {
          req.items.forEach((item: any) => {
            const namaBarang = item.nama_barang || item.barang_nama;
            if (namaBarang) {
              if (!barangRequestCount[namaBarang]) {
                barangRequestCount[namaBarang] = { count: 0 };
              }
              barangRequestCount[namaBarang].count += parseInt(item.jumlah_dibutuhkan || 1);
              // Simpan foto jika ada
              if (item.foto && !barangRequestCount[namaBarang].foto) {
                barangRequestCount[namaBarang].foto = item.foto;
              }
            }
          });
        } else {
          // Handle flat structure
          const namaBarang = req.nama_barang || req.barang_nama;
          if (namaBarang) {
            if (!barangRequestCount[namaBarang]) {
              barangRequestCount[namaBarang] = { count: 0 };
            }
            barangRequestCount[namaBarang].count += parseInt(req.jumlah_dibutuhkan || 1);
            if (req.foto && !barangRequestCount[namaBarang].foto) {
              barangRequestCount[namaBarang].foto = req.foto;
            }
          }
        }
      });

      // Sort dan ambil top 3 barang
      const barangTerpopuler = Object.entries(barangRequestCount)
        .map(([name, data]) => ({ name, count: data.count, foto: data.foto }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 3);

      setStats({
        totalTransaksi: transaksi.length,
        totalPendapatan,
        totalPemasok: pemasok.length,
        totalPelanggan: pelanggan.length,
        totalBarang: barang.length,
        transaksiHariIni: transaksiHariIni.length,
        pendapatanHariIni,
        barangTerpopuler,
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
      const headers = ["No", "ID", "Tanggal", "Pelanggan", "Pemasok", "Nominal", "Status"];
      const rows = rawData.transaksi.map((t: any, i: number) => [
        i + 1,
        t.id_transaksi,
        formatDate(t.tgl_transaksi || t.created_at),
        t.pelanggan_nama || "-",
        t.pemasok_nama || "-",
        t.nominal || 0,
        t.status || "-",
      ]);
      const csv = generateCSV(headers, rows);
      const dateStr = new Date().toISOString().split("T")[0];
      await exportToCSV(`Laporan_Transaksi_${dateStr}.csv`, csv);
    } catch (error) {
      console.error("Export transaksi error:", error);
    } finally {
      setExporting(null);
    }
  };

  const handleExportPengguna = async () => {
    if (exporting) return;
    setExporting("pengguna");
    try {
      // Export pemasok
      const pemasokHeaders = ["No", "ID", "Nama", "No Telpon", "Alamat", "Status"];
      const pemasokRows = rawData.pemasok.map((p: any, i: number) => [
        i + 1,
        p.id_penitip,
        p.nama || "-",
        p.no_telpon || "-",
        p.alamat || "-",
        p.status || "-",
      ]);

      // Export pelanggan
      const pelangganHeaders = ["No", "ID", "Nama", "No Telpon", "Alamat", "Status"];
      const pelangganRows = rawData.pelanggan.map((p: any, i: number) => [
        i + 1,
        p.id_pelanggan,
        p.nama || "-",
        p.no_telpon || "-",
        p.alamat || "-",
        p.status || "-",
      ]);

      // Gabungkan dengan separator
      const allHeaders = ["Tipe", "No", "ID", "Nama", "No Telpon", "Alamat", "Status"];
      const allRows = [
        ...pemasokRows.map((r: any[]) => ["Pemasok", ...r]),
        ...pelangganRows.map((r: any[]) => ["Pelanggan", ...r]),
      ];

      const csv = generateCSV(allHeaders, allRows);
      const dateStr = new Date().toISOString().split("T")[0];
      await exportToCSV(`Data_Pengguna_${dateStr}.csv`, csv);
    } catch (error) {
      console.error("Export pengguna error:", error);
    } finally {
      setExporting(null);
    }
  };

  const handleExportBarang = async () => {
    if (exporting) return;
    setExporting("barang");
    try {
      const headers = ["No", "ID", "Nama Barang", "Harga", "Stok", "Kategori", "Status"];
      const rows = rawData.barang.map((b: any, i: number) => [
        i + 1,
        b.id_barang,
        b.nama || "-",
        b.harga || 0,
        b.stok || 0,
        b.kategori || "-",
        b.status || "-",
      ]);
      const csv = generateCSV(headers, rows);
      const dateStr = new Date().toISOString().split("T")[0];
      await exportToCSV(`Data_Barang_${dateStr}.csv`, csv);
    } catch (error) {
      console.error("Export barang error:", error);
    } finally {
      setExporting(null);
    }
  };

  const SummaryCard = ({ title, value, icon, color }: any) => (
    <View style={[styles.summaryCard, { backgroundColor: surfaceColor, borderColor }]}>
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
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <AdminHeader
        title="Laporan"
        borderBottom={true}
      />

      {loading ? (
        <SkeletonLaporan />
      ) : (
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={primaryColor}
              colors={[primaryColor]}
            />
          }
        >
          {/* Tab Switcher */}
          <View style={[styles.tabContainer, { backgroundColor: surfaceSubduedColor }]}>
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
              <View style={[styles.mainCard, { backgroundColor: primaryColor, shadowColor: primaryColor }]}>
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
                  color={purpleColor}
                />
                <SummaryCard
                  title="Pemasok"
                  value={stats.totalPemasok}
                  icon="business"
                  color={warningColor}
                />
                <SummaryCard
                  title="Barang"
                  value={stats.totalBarang}
                  icon="cube"
                  color={slateColor}
                />
                <SummaryCard
                  title="Transaksi"
                  value={stats.totalTransaksi}
                  icon="receipt"
                  color={infoColor}
                />
              </View>

              {/* Export Actions */}
              <Text
                variant="h6"
                style={[styles.sectionTitle, { marginTop: 20, color: textColor }]}
              >
                Unduh Laporan
              </Text>
              <View style={[styles.exportList, { backgroundColor: surfaceColor, borderColor }]}>
                <TouchableOpacity
                  style={[styles.exportItem, { borderBottomColor: borderColor }]}
                  onPress={handleExportTransaksi}
                  disabled={!!exporting}
                >
                  <View
                    style={[
                      styles.exportIconBox,
                      { backgroundColor: isDark ? "#1E293B" : "#E3F2FD" },
                    ]}
                  >
                    <Ionicons name="document-text" size={20} color={infoColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.exportTitle, { color: textColor }]}>Laporan Transaksi</Text>
                    <Text style={[styles.exportSub, { color: textSubduedColor }]}>
                      Format CSV • Semua Data Transaksi
                    </Text>
                  </View>
                  {exporting === "transaksi" ? (
                    <ActivityIndicator size="small" color={infoColor} />
                  ) : (
                    <Ionicons name="download-outline" size={20} color={textSubduedColor} />
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.exportItem, { borderBottomColor: borderColor }]}
                  onPress={handleExportPengguna}
                  disabled={!!exporting}
                >
                  <View
                    style={[
                      styles.exportIconBox,
                      { backgroundColor: isDark ? "#064E3B" : "#E8F5E9" },
                    ]}
                  >
                    <Ionicons name="people" size={20} color={successColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.exportTitle, { color: textColor }]}>Data Pengguna</Text>
                    <Text style={[styles.exportSub, { color: textSubduedColor }]}>
                      Format CSV • Pemasok & Pelanggan
                    </Text>
                  </View>
                  {exporting === "pengguna" ? (
                    <ActivityIndicator size="small" color={successColor} />
                  ) : (
                    <Ionicons name="download-outline" size={20} color={textSubduedColor} />
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.exportItem, { borderBottomWidth: 0 }]}
                  onPress={handleExportBarang}
                  disabled={!!exporting}
                >
                  <View
                    style={[
                      styles.exportIconBox,
                      { backgroundColor: isDark ? "#451A1A" : "#FFF3E0" },
                    ]}
                  >
                    <Ionicons name="cube" size={20} color={warningColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.exportTitle, { color: textColor }]}>
                      Data Barang & Penitipan
                    </Text>
                    <Text style={[styles.exportSub, { color: textSubduedColor }]}>
                      Format CSV • Semua Data Barang
                    </Text>
                  </View>
                  {exporting === "barang" ? (
                    <ActivityIndicator size="small" color={warningColor} />
                  ) : (
                    <Ionicons name="download-outline" size={20} color={textSubduedColor} />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.content}>
              {/* Barang Terpopuler */}
              <Text variant="h6" style={[styles.sectionTitle, { color: textColor }]}>
                Analisis Permintaan Barang
              </Text>
              {stats.barangTerpopuler.length > 0 ? (
                <View style={[styles.rankingContainer, { backgroundColor: surfaceColor, borderColor }]}>
                  {stats.barangTerpopuler.map((item, i) => {
                    const colors = ["#1976D2", "#4CAF50", "#FF9800"];

                    return (
                      <View
                        key={i}
                        style={[
                          styles.rankingItem,
                          i !== stats.barangTerpopuler.length - 1 &&
                          [styles.borderBottom, { borderBottomColor: borderColor }],
                        ]}
                      >
                        {item.foto ? (
                          <Image
                            source={{ uri: getImageUrl(item.foto) }}
                            style={[styles.barangImage, { backgroundColor: surfaceSubduedColor }]}
                          />
                        ) : (
                          <View style={[styles.barangImagePlaceholder, { backgroundColor: colors[i] + "15" }]}>
                            <Ionicons name="cube-outline" size={24} color={colors[i]} />
                          </View>
                        )}
                        <View style={{ flex: 1, marginLeft: 12 }}>
                          <Text style={[styles.rankingName, { color: textColor }]}>{item.name}</Text>
                          <Text style={[styles.rankingCount, { color: textSubduedColor }]}>
                            {item.count} Unit Direquest
                          </Text>
                        </View>
                        <Text style={styles.rankingPos}>#{i + 1}</Text>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <View style={[styles.performanceCard, { backgroundColor: surfaceSubduedColor, borderColor }]}>
                  <Text style={{ textAlign: "center", color: textSubduedColor }}>
                    Belum ada data request barang
                  </Text>
                </View>
              )}

              {/* Info Section */}
              <View style={[styles.insightBox, { backgroundColor: isDark ? "#1E293B" : "#F0F7FF", borderColor: isDark ? "#334155" : "#BBDEFB" }]}>
                <Ionicons name="information-circle" size={24} color={primaryColor} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.insightTitle, { color: isDark ? "#3B82F6" : "#0D47A1" }]}>Informasi</Text>
                  <Text style={[styles.insightText, { color: isDark ? "#94A3B8" : "#1565C0" }]}>
                    Data menampilkan barang yang paling banyak direquest oleh
                    pelanggan. Gunakan informasi ini untuk perencanaan stok dan
                    prioritas pengadaan.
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
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 10, color: "#666" },
  scrollView: { flex: 1 },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 15,
    padding: 5,
    margin: 20,
    height: Platform.OS === 'android' ? 58 : 48
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", borderRadius: 12 },
  activeTab: { backgroundColor: "#1976D2" },
  tabText: { fontSize: 13, fontWeight: "700", color: "#64748B" },
  activeTabText: { color: "#ffffff" },
  content: { paddingHorizontal: 20, paddingBottom: 30 },
  sectionTitle: { marginBottom: 16, fontWeight: "700" },

  // Main Card Styles
  mainCard: {
    backgroundColor: "#1976D2",
    padding: 24,
    borderRadius: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
    elevation: 4,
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
  performanceCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  progressLabel: { fontSize: 14, color: "#666" },
  progressValue: { fontSize: 18, fontWeight: "bold", color: "#1976D2" },
  progressBarBg: {
    height: 8,
    backgroundColor: "#E0E0E0",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBarFill: { height: "100%", borderRadius: 4 },
  progressSub: { fontSize: 12, color: "#999", marginTop: 10 },

  rankingContainer: {
    borderRadius: 16,
    borderWidth: 1,
  },
  rankingItem: { flexDirection: "row", alignItems: "center", padding: 16 },
  borderBottom: { borderBottomWidth: 1 },
  rankingIcon: { padding: 8, borderRadius: 8 },
  barangImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  barangImagePlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankingName: { fontSize: 14, fontWeight: "600" },
  rankingCount: { fontSize: 12 },
  rankingPos: { fontSize: 14, fontWeight: "bold", color: "#CCC" },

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
    color: "#0D47A1",
    marginBottom: 2,
  },
  insightText: { fontSize: 13, color: "#1565C0", lineHeight: 18 },
});
