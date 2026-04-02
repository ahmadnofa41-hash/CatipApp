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
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useThemeColor } from "../../hooks/use-theme-color";
import { apiService, getImageUrl } from "../../services/api";
import AdminHeader from "../../components/AdminHeader";
import { Text } from "../../components/Text";
import { SkeletonLaporan } from "../../components/SkeletonLoader";
import { generateCSV, exportToCSV, formatDate } from "../../utils/exportUtils";

export default function LaporanScreen() {
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("statistik");
  const [rawRequests, setRawRequests] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalRequest: 0,
    requestPending: 0,
    requestDisetujui: 0,
    requestDitolak: 0,
    totalBarangDirequest: 0,
    barangTerbanyak: [] as { name: string; count: number; foto?: string }[],
  });

  const { isDark } = useTheme();

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const cardBg = useThemeColor({}, 'surface');
  const tabBg = useThemeColor({ light: '#F1F5F9', dark: '#1E293B' }, 'surfaceSubdued');
  const tabActiveBg = useThemeColor({ light: '#1976D2', dark: '#3B82F6' }, 'tint');
  const mainCardSubColor = useThemeColor({ light: 'rgba(255,255,255,0.7)', dark: 'rgba(255,255,255,0.7)' }, 'text');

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

      const requests = await apiService.getAllRequestBarang(token);
      setRawRequests(requests);

      const requestPending = requests.filter((r: any) => r.status === "pending").length;
      const requestDisetujui = requests.filter((r: any) => r.status === "disetujui").length;
      const requestDitolak = requests.filter((r: any) => r.status === "ditolak").length;

      // Hitung total barang yang direquest
      let totalBarangDirequest = 0;
      const barangCount: Record<string, { count: number; foto?: string }> = {};

      requests.forEach((req: any) => {
        if (req.items && Array.isArray(req.items)) {
          req.items.forEach((item: any) => {
            totalBarangDirequest += parseInt(item.jumlah_dibutuhkan || 0);
            const namaBarang = item.nama_barang;
            if (namaBarang) {
              if (!barangCount[namaBarang]) {
                barangCount[namaBarang] = { count: 0 };
              }
              barangCount[namaBarang].count += parseInt(item.jumlah_dibutuhkan || 0);
              if (item.foto && !barangCount[namaBarang].foto) {
                barangCount[namaBarang].foto = item.foto;
              }
            }
          });
        }
      });

      // Sort barang terbanyak
      const barangTerbanyak = Object.entries(barangCount)
        .map(([name, data]) => ({ name, count: data.count, foto: data.foto }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 3);

      setStats({
        totalRequest: requests.length,
        requestPending,
        requestDisetujui,
        requestDitolak,
        totalBarangDirequest,
        barangTerbanyak,
      });
    } catch (error) {
      console.error("Error loading laporan data:", error);
      Alert.alert("Error", "Gagal memuat data laporan");
    } finally {
      setLoading(false);
    }
  };

  // ====== EXPORT FUNCTIONS ======

  const handleExportRequest = async () => {
    if (exporting) return;
    setExporting("request");
    try {
      const headers = ["No", "ID", "Tanggal Request", "Status", "Nama Barang", "Jumlah", "Harga Estimasi"];
      const rows: any[][] = [];
      rawRequests.forEach((req: any, i: number) => {
        if (req.items && Array.isArray(req.items)) {
          req.items.forEach((item: any, j: number) => {
            rows.push([
              rows.length + 1,
              req.id_request_barang,
              formatDate(req.tanggal_request || req.created_at),
              req.status || "-",
              item.nama_barang || "-",
              item.jumlah_dibutuhkan || 0,
              item.harga_estimasi || 0,
            ]);
          });
        } else {
          rows.push([
            rows.length + 1,
            req.id_request_barang,
            formatDate(req.tanggal_request || req.created_at),
            req.status || "-",
            req.nama_barang || "-",
            req.jumlah_dibutuhkan || 0,
            req.harga_estimasi || 0,
          ]);
        }
      });
      const csv = generateCSV(headers, rows);
      const dateStr = new Date().toISOString().split("T")[0];
      await exportToCSV(`Laporan_Request_Pelanggan_${dateStr}.csv`, csv);
    } catch (error) {
      console.error("Export request error:", error);
    } finally {
      setExporting(null);
    }
  };

  const handleExportBarangDirequest = async () => {
    if (exporting) return;
    setExporting("barang");
    try {
      // Hitung agregasi barang
      const barangAgg: Record<string, { totalUnit: number; frekuensi: number }> = {};
      rawRequests.forEach((req: any) => {
        if (req.items && Array.isArray(req.items)) {
          req.items.forEach((item: any) => {
            const nama = item.nama_barang;
            if (nama) {
              if (!barangAgg[nama]) barangAgg[nama] = { totalUnit: 0, frekuensi: 0 };
              barangAgg[nama].totalUnit += parseInt(item.jumlah_dibutuhkan || 0);
              barangAgg[nama].frekuensi += 1;
            }
          });
        }
      });

      const headers = ["No", "Nama Barang", "Total Unit Direquest", "Frekuensi Request"];
      const rows = Object.entries(barangAgg)
        .sort(([, a], [, b]) => b.totalUnit - a.totalUnit)
        .map(([name, data], i) => [
          i + 1,
          name,
          data.totalUnit,
          data.frekuensi,
        ]);

      const csv = generateCSV(headers, rows);
      const dateStr = new Date().toISOString().split("T")[0];
      await exportToCSV(`Data_Barang_Direquest_${dateStr}.csv`, csv);
    } catch (error) {
      console.error("Export barang error:", error);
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
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <View style={[styles.tabContainer, { backgroundColor: tabBg }]}>
            <TouchableOpacity
              style={[
                styles.tab,
                activeTab === "statistik" && [styles.activeTab, { backgroundColor: tabActiveBg }],
              ]}
              onPress={() => setActiveTab("statistik")}
            >
              <Text
                style={[
                  styles.tabText, { color: textSubduedColor },
                  activeTab === "statistik" && styles.activeTabText,
                ]}
              >
                Statistik
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === "analisis" && [styles.activeTab, { backgroundColor: tabActiveBg }]]}
              onPress={() => setActiveTab("analisis")}
            >
              <Text
                style={[
                  styles.tabText, { color: textSubduedColor },
                  activeTab === "analisis" && styles.activeTabText,
                ]}
              >
                Analisis
              </Text>
            </TouchableOpacity>
          </View>

          {activeTab === "statistik" ? (
            <View style={styles.content}>
              <View style={[styles.mainCard, { backgroundColor: primaryColor, shadowColor: primaryColor }]}>
                <View>
                  <Text style={[styles.mainCardLabel, { color: mainCardSubColor }]}>Total Request Barang</Text>
                  <Text style={styles.mainCardValue}>
                    {stats.totalRequest}
                  </Text>
                  <View style={styles.mainCardFooter}>
                    <Ionicons name="checkmark-circle" size={16} color="#A5D6A7" />
                    <Text style={styles.mainCardSub}>
                      {" "}
                      {stats.requestDisetujui} Disetujui
                    </Text>
                  </View>
                </View>
                <View style={styles.mainCardIcon}>
                  <Ionicons
                    name="document-text"
                    size={40}
                    color="rgba(255,255,255,0.3)"
                  />
                </View>
              </View>

              <Text variant="h6" style={[styles.sectionTitle, { color: textColor }]}>
                Ringkasan Permintaan
              </Text>
              <View style={styles.gridContainer}>
                <SummaryCard
                  title="Pending"
                  value={stats.requestPending}
                  icon="time"
                  color="#FF9800"
                />
                <SummaryCard
                  title="Disetujui"
                  value={stats.requestDisetujui}
                  icon="checkmark-circle"
                  color="#4CAF50"
                />
                <SummaryCard
                  title="Ditolak"
                  value={stats.requestDitolak}
                  icon="close-circle"
                  color="#F44336"
                />
                <SummaryCard
                  title="Total Unit"
                  value={stats.totalBarangDirequest}
                  icon="cube"
                  color="#2196F3"
                />
              </View>

              <Text
                variant="h6"
                style={[styles.sectionTitle, { marginTop: 20, color: textColor }]}
              >
                Unduh Laporan
              </Text>
              <View style={[styles.exportList, { backgroundColor: cardBg, borderColor }]}>
                <TouchableOpacity
                  style={[styles.exportItem, { borderBottomColor: borderColor }]}
                  onPress={handleExportRequest}
                  disabled={!!exporting}
                >
                  <View
                    style={[
                      styles.exportIconBox,
                      { backgroundColor: isDark ? "#1E3A8A20" : "#E3F2FD" },
                    ]}
                  >
                    <Ionicons name="document-text" size={20} color={primaryColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.exportTitle, { color: textColor }]}>Laporan Request</Text>
                    <Text style={[styles.exportSub, { color: textSubduedColor }]}>
                      Format CSV • Semua Data Request
                    </Text>
                  </View>
                  {exporting === "request" ? (
                    <ActivityIndicator size="small" color={primaryColor} />
                  ) : (
                    <Ionicons name="download-outline" size={20} color={textSubduedColor} />
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.exportItem, { borderBottomWidth: 0 }]}
                  onPress={handleExportBarangDirequest}
                  disabled={!!exporting}
                >
                  <View
                    style={[
                      styles.exportIconBox,
                      { backgroundColor: isDark ? "#451A1A20" : "#FFF3E0" },
                    ]}
                  >
                    <Ionicons name="cube" size={20} color="#FF9800" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.exportTitle, { color: textColor }]}>
                      Data Barang Direquest
                    </Text>
                    <Text style={[styles.exportSub, { color: textSubduedColor }]}>
                      Format CSV • Ringkasan Barang
                    </Text>
                  </View>
                  {exporting === "barang" ? (
                    <ActivityIndicator size="small" color="#FF9800" />
                  ) : (
                    <Ionicons name="download-outline" size={20} color={textSubduedColor} />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.content}>
              <Text variant="h6" style={[styles.sectionTitle, { color: textColor }]}>
                Barang Paling Banyak Direquest
              </Text>
              {stats.barangTerbanyak.length > 0 ? (
                <View style={[styles.rankingContainer, { backgroundColor: surfaceSubduedColor, borderColor }]}>
                  {stats.barangTerbanyak.map((item, i) => {
                    const colors = ["#1976D2", "#4CAF50", "#FF9800"];

                    return (
                      <View
                        key={i}
                        style={[
                          styles.rankingItem,
                          i !== stats.barangTerbanyak.length - 1 &&
                          [styles.borderBottom, { borderBottomColor: borderColor }],
                        ]}
                      >
                        {item.foto ? (
                          <Image
                            source={{ uri: getImageUrl(item.foto) }}
                            style={styles.barangImage}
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

              <View style={[styles.insightBox, { backgroundColor: isDark ? "#1E3A8A20" : "#F0F7FF", borderColor: isDark ? "#1E40AF" : "#BBDEFB" }]}>
                <Ionicons name="information-circle" size={24} color={primaryColor} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.insightTitle, { color: isDark ? primaryColor : "#0D47A1" }]}>Informasi</Text>
                  <Text style={[styles.insightText, { color: isDark ? textColor : "#1565C0" }]}>
                    Data menampilkan barang yang paling sering Anda request.
                    Gunakan informasi ini untuk perencanaan kebutuhan stok warung Anda.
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
  activeTab: { backgroundColor: "#1976D2" },
  tabText: { fontSize: 13, fontWeight: "700" },
  activeTabText: { color: "#ffffff" },
  content: { paddingHorizontal: 20, paddingBottom: 30 },
  sectionTitle: { marginBottom: 16, fontWeight: "700" },
  mainCard: {
    padding: 24,
    borderRadius: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  mainCardLabel: { fontSize: 14 },
  mainCardValue: {
    color: "#FFF",
    fontSize: 26,
    fontWeight: "bold",
    marginVertical: 12,
  },
  mainCardFooter: { flexDirection: "row", alignItems: "center" },
  mainCardSub: { color: "#FFF", fontSize: 12, fontWeight: "500" },
  mainCardIcon: { opacity: 0.8 },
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
  performanceCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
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
    backgroundColor: '#F1F5F9',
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
    backgroundColor: "#F0F7FF",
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
