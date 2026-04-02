import React, { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  Platform,
  StyleSheet,
  Dimensions,
  SafeAreaView,
  useColorScheme,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { apiService } from "../../services/api";
import { notificationService } from "../../services/notificationService";
import { Ionicons } from "@expo/vector-icons";
import { showComingSoonAlert } from "../../utils/alerts";
import { Text } from "../../components/Text";
import { SkeletonMenuGrid } from "../../components/SkeletonLoader";
import { useTheme } from "../../contexts/ThemeContext";
import { useThemeColor } from "../../hooks/use-theme-color";
import { getImageUrl } from "../../services/api";
import {
  SCREEN_SIZES,
  getResponsivePadding,
  getResponsiveFontSize,
  getHeaderPadding,
} from "../../utils/responsive";

const { width: screenWidth } = Dimensions.get("window");
const isSmallScreen = SCREEN_SIZES.SMALL;
const padding = getResponsivePadding();
const headerPadding = getHeaderPadding();

export default function AdminDashboard() {
  const { user, token } = useAuth();
  const { isDark } = useTheme();

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#666', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const cardColor = useThemeColor({ light: '#fff', dark: '#1E293B' }, 'card');
  const iconBgColor = useThemeColor({ light: '#f8f9fa', dark: '#334155' }, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#1976D2', dark: '#3B82F6' }, 'tint');

  const [stats, setStats] = useState({
    totalPemasok: 0,
    totalPelanggan: 0,
    totalRequestBarang: 0,
    totalTransaksi: 0,
  });
  const [popularBarang, setPopularBarang] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  useEffect(() => {
    // Only load stats if we have token and user
    if (token && user) {
      loadStats();
      loadNotificationCount();
      loadPopularBarang();
    }
  }, [token, user]);

  const loadNotificationCount = async () => {
    try {
      if (!token) return;
      await notificationService.loadNotificationsFromBackend(token);
      setUnreadNotifications(notificationService.getUnreadCount());
    } catch (error) {
      console.error('Error loading notification count:', error);
    }
  };

  const loadStats = async () => {
    try {
      if (!token) {
        console.log("No token available for loading stats");
        return;
      }

      setIsLoadingStats(true);
      console.log("Loading stats with token:", token.substring(0, 10) + "...");

      // Load stats with better error handling
      const results = await Promise.allSettled([
        apiService.getAllUsers(token),
        apiService.getAllTransaksi(token),
        apiService.getAllBarang(token),
        apiService.getAllRequestBarang(token),
        apiService.getAllPemasok(token),
        apiService.getAllPelanggan(token),
      ]);

      const users = results[0].status === "fulfilled" ? results[0].value : [];
      const transaksi =
        results[1].status === "fulfilled" ? results[1].value : [];
      const barang = results[2].status === "fulfilled" ? results[2].value : [];
      const requestBarang =
        results[3].status === "fulfilled" ? results[3].value : [];
      const pemasok = results[4].status === "fulfilled" ? results[4].value : [];
      const pelanggan =
        results[5].status === "fulfilled" ? results[5].value : [];

      // Log any errors but don't fail completely
      results.forEach((result, index) => {
        if (result.status === "rejected") {
          const names = [
            "users",
            "transaksi",
            "barang",
            "request-barang",
            "pemasok",
            "pelanggan",
          ];
          console.error(`Error loading ${names[index]}:`, result.reason);
        }
      });

      setStats({
        totalPemasok: pemasok.length,
        totalPelanggan: pelanggan.length,
        totalRequestBarang: requestBarang.length,
        totalTransaksi: transaksi.length,
      });

      console.log("Stats loaded successfully:", {
        users: users.length,
        transaksi: transaksi.length,
        barang: barang.length,
        requestBarang: requestBarang.length,
        pemasok: pemasok.length,
        pelanggan: pelanggan.length,
      });
    } catch (error) {
      console.error("Error loading stats:", error);
      setStats({
        totalPemasok: 0,
        totalPelanggan: 0,
        totalRequestBarang: 0,
        totalTransaksi: 0,
      });
    } finally {
      setIsLoadingStats(false);
    }
  };

  const loadPopularBarang = async () => {
    try {
      if (!token) return;
      const popular = await apiService.getPopularBarang(token, 5);
      setPopularBarang(popular);
    } catch (error) {
      console.error("Error loading popular barang:", error);
      setPopularBarang([]);
    }
  };

  const formatCurrency = (amount: number) => {
    const num = Number(amount) || 0;
    return `Rp${num.toLocaleString('id-ID')}`;
  };

  const menuItems = [
    {
      title: "Pemasok",
      icon: "business",
      route: "/admin/pemasok",
      color: "#42A5F5",
    },
    {
      title: "Pelanggan",
      icon: "people",
      route: "/admin/pelanggan",
      color: "#2196F3",
    },
    {
      title: "Barang",
      icon: "cube",
      route: "/admin/barang-list",
      color: "#1E88E5",
    },
    {
      title: "Permintaan",
      icon: "mail",
      route: "/admin/penerimaan-list",
      color: "#1976D2",
    },
    {
      title: "Transaksi",
      icon: "card",
      route: "/admin/transaksi",
      color: "#1565C0",
    },
    {
      title: "Laporan",
      icon: "bar-chart",
      route: "/admin/laporan",
      color: "#0D47A1",
    },
  ];

  const getStatCardColor = (index: number) => {
    const colors = isDark
      ? ["#1E3A8A", "#064E3B", "#4A044E", "#78350F"]
      : ["#F8FAFC", "#F0FDF4", "#FAF5FF", "#FFFBEB"];
    return colors[index % colors.length];
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor }]}>
          <View style={styles.logoContainer}>
            <Image
              source={require("../../assets/images/logo-app.jpeg")}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <Text variant="h6" style={[styles.logoText, { color: textColor }]}>
              Catip App
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => router.push("/admin/notifications")}
              style={[styles.notificationButton, { backgroundColor: iconBgColor }]}
            >
              <Ionicons name="notifications-outline" size={20} color={textSubduedColor} />
              {unreadNotifications > 0 && (
                <View style={styles.notificationDot} />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push("/admin/settings")}
              style={[styles.settingsButton, { backgroundColor: iconBgColor }]}
            >
              <Ionicons name="settings-outline" size={20} color={textSubduedColor} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Welcome Section */}
        <View style={[styles.welcomeSection, { backgroundColor }]}>
          <Text variant="h4" style={[styles.welcomeTitle, { color: textColor }]}>
            Hai, Admin Penitipan Barang
          </Text>
        </View>

        {/* Stats Cards */}
        <View style={[styles.statsSection, { backgroundColor }]}>
          <Text variant="h5" style={[styles.statsSectionTitle, { color: textColor }]}>
            Statistik
          </Text>
          <View style={styles.statsContainer}>
            {[
              { label: "Pemasok", value: stats.totalPemasok, color: isDark ? "#60A5FA" : "#2196F3" },
              {
                label: "Pelanggan",
                value: stats.totalPelanggan,
                color: isDark ? "#4ADE80" : "#4CAF50",
              },
              {
                label: "Permintaan",
                value: stats.totalRequestBarang,
                color: isDark ? "#C084FC" : "#9C27B0",
              },
              {
                label: "Transaksi",
                value: stats.totalTransaksi,
                color: isDark ? "#FBBF24" : "#FF9800",
              },
            ].map((stat, index) => (
              <View
                key={index}
                style={[
                  styles.statCard,
                  { backgroundColor: getStatCardColor(index) },
                ]}
              >
                <Text
                  variant="h3"
                  style={[styles.statNumber, { color: stat.color }]}
                >
                  {stat.value}
                </Text>
                <Text
                  variant="body2"
                  style={[styles.statLabel, { color: textSubduedColor }]}
                  numberOfLines={1} // Memaksa 1 baris
                  adjustsFontSizeToFit // Mengecilkan font otomatis jika teks kepanjangan
                  minimumFontScale={0.8} // Batas pengecilan font (80% dari ukuran asli)
                >
                  {stat.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Menu Grid */}
        <View style={styles.menuSection}>
          <Text variant="h5" style={[styles.menuSectionTitle, { color: textColor }]}>
            Menu
          </Text>
          {isLoadingStats ? (
            <SkeletonMenuGrid />
          ) : (
            <View style={styles.menuGrid}>
              {menuItems.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.menuCard}
                  onPress={() => router.push(item.route)}
                >
                  <View
                    style={[
                      styles.menuIconContainer,
                      { backgroundColor: item.color },
                    ]}
                  >
                    <Ionicons name={item.icon} size={24} color="white" />
                  </View>
                  <Text variant="body2" style={[styles.menuLabel, { color: textColor }]}>
                    {item.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Map Section */}
        <View style={[styles.mapSection, { backgroundColor }]}>
          <Text variant="h5" style={[styles.mapSectionTitle, { color: textColor }]}>
            Lokasi Tracking
          </Text>
          <TouchableOpacity
            style={[styles.mapCard, { elevation: isDark ? 0 : 6 }]}
            onPress={() => router.push("/admin/map-tracking")}
            activeOpacity={0.9}
          >
            <View style={styles.mapBgPattern}>
              <Ionicons name="map-outline" size={150} color="rgba(255,255,255,0.15)" style={styles.bgIcon} />
            </View>
            <View style={styles.mapCardBody}>
              <View style={styles.mapIconCircle}>
                <Ionicons name="location" size={28} color="#1976D2" />
              </View>
              <View style={styles.mapInfo}>
                <Text variant="h6" style={styles.mapTitle}>
                  Tracking Lokasi
                </Text>
                <Text variant="body2" style={styles.mapDescription}>
                  Pantau lokasi pelanggan dan penitip secara real-time
                </Text>
              </View>
              <Ionicons name="chevron-forward-circle" size={32} color="rgba(255,255,255,0.5)" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Barang Terpopuler */}
        <View style={[styles.popularSection, { backgroundColor }]}>
          <View style={styles.popularHeaderRow}>
            <Text variant="h5" style={[styles.popularSectionTitle, { color: textColor }]}>
              Barang Terpopuler
            </Text>
            <TouchableOpacity onPress={() => router.push("/admin/barang-list")}>
              <Text style={[styles.seeAllText, { color: primaryColor }]}>Lihat Semua</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.popularScroll}>
            {popularBarang.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.popularCard, { backgroundColor: cardColor, borderColor }]}
                onPress={() => router.push(`/admin/barang-detail?id=${item.id_barang}`)}
              >
                {item.foto ? (
                  <Image source={{ uri: getImageUrl(item.foto) }} style={styles.popularImage} />
                ) : (
                  <View style={[styles.popularImagePlaceholder, { backgroundColor: iconBgColor }]}>
                    <Ionicons name="cube-outline" size={32} color={textSubduedColor} />
                  </View>
                )}
                <View style={styles.popularInfo}>
                  <Text style={[styles.popularName, { color: textColor }]} numberOfLines={2}>{item.nama}</Text>
                  <Text style={[styles.popularPrice, { color: isDark ? '#FF8A65' : '#FF5722' }]}>{formatCurrency(item.harga)}</Text>
                  <View style={styles.popularBadge}>
                    <Ionicons name="flame" size={12} color="#FF5722" />
                    <Text style={styles.popularBadgeText}>{item.total_terjual || 0} terjual</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
            {popularBarang.length === 0 && (
              <View style={[styles.emptyPopular, { backgroundColor: iconBgColor }]}>
                <Ionicons name="cube-outline" size={40} color={textSubduedColor} />
                <Text style={[styles.emptyText, { color: textSubduedColor }]}>Belum ada data</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 37 : (Platform.OS === 'ios' ? headerPadding.paddingTop - 10 : headerPadding.paddingTop),
    paddingBottom: 10,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  logoImage: {
    width: 22,
    height: 22,
    borderRadius: 6,
  },
  logoText: {
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 8,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: isSmallScreen ? 6 : 8,
    paddingVertical: 4,
  },
  logoutText: {
    fontSize: isSmallScreen ? 11 : 12,
    color: "#dc3545",
    marginLeft: 4,
    fontWeight: "500",
  },
  settingsButton: {
    padding: 8,
    borderRadius: 20,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  notificationButton: {
    padding: 8,
    borderRadius: 20,
    position: "relative",
  },
  notificationDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    backgroundColor: "#FF4444",
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#f8f9fa",
  },
  welcomeSection: {
    paddingHorizontal: isSmallScreen ? 15 : 20,
    paddingTop: isSmallScreen ? 5 : 8,
    paddingBottom: isSmallScreen ? 8 : 10,
  },
  welcomeTitle: {
    fontSize: isSmallScreen ? 15 : 17,
    fontWeight: "650",
    color: "#444",
  },
  statsSection: {
    paddingHorizontal: isSmallScreen ? 15 : 20,
    paddingVertical: isSmallScreen ? 15 : 0,
    marginBottom: 10,
  },
  statsSectionTitle: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: isSmallScreen ? 12 : 16,
  },
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: isSmallScreen ? 4 : 8,
  },
  statCard: {
    minWidth: isSmallScreen ? "48%" : "22%",
    maxWidth: "48%",
    flex: 1,
    padding: isSmallScreen ? 8 : 10,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  statNumber: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: isSmallScreen ? 10 : 11, // Sedikit diperkecil agar lebih aman
    color: "#666",
    fontWeight: "500",
    textAlign: "center",
    width: "100%", // Pastikan mengambil lebar penuh kartu
    flexWrap: "nowrap", // Tambahan untuk mencegah wrapping di beberapa versi RN
  },
  mapSection: {
    paddingHorizontal: isSmallScreen ? 15 : 20,
    paddingVertical: isSmallScreen ? 15 : 10,
  },
  mapSectionTitle: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: isSmallScreen ? 12 : 16,
  },
  mapCard: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    height: 120,
    overflow: 'hidden',
    elevation: 6,
    position: 'relative',
  },
  mapBgPattern: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bgIcon: {
    position: 'absolute',
    right: -20,
    bottom: -40,
  },
  mapCardBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 2,
  },
  mapIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  mapInfo: {
    flex: 1,
  },
  mapTitle: {
    fontSize: isSmallScreen ? 13 : 14,
    fontWeight: "bold",
    color: "#fff",
  },
  mapDescription: {
    fontSize: isSmallScreen ? 10 : 11,
    color: "rgba(255,255,255,0.6)",
    marginTop: 2,
    lineHeight: isSmallScreen ? 13 : 16,
  },
  menuSection: {
    paddingHorizontal: isSmallScreen ? 15 : 20,
    paddingVertical: isSmallScreen ? 15 : 10,
  },
  menuSectionTitle: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: isSmallScreen ? 12 : 16,
  },
  menuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    gap: isSmallScreen ? 4 : 8,
  },
  menuCard: {
    width: "23%",
    minWidth: 70,
    alignItems: "center",
    marginBottom: isSmallScreen ? 12 : 16,
  },
  menuIconContainer: {
    width: isSmallScreen ? 50 : 55,
    height: isSmallScreen ? 50 : 55,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  menuLabel: {
    fontSize: isSmallScreen ? 10 : 11,
    color: "#333",
    textAlign: "center",
    fontWeight: "600",
    marginTop: 2,
    lineHeight: isSmallScreen ? 12 : 14,
  },
  infoSection: {
    paddingHorizontal: isSmallScreen ? 15 : 20,
    paddingBottom: isSmallScreen ? 15 : 20,
  },
  infoTitle: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  infoSubtitle: {
    fontSize: isSmallScreen ? 13 : 14,
    color: "#666",
    marginBottom: isSmallScreen ? 15 : 20,
    lineHeight: isSmallScreen ? 18 : 20,
  },
  infoCard: {
    backgroundColor: "white",
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: "#E3F2FD",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoCardTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  infoCardSubtitle: {
    fontSize: 12,
    color: "#666",
    lineHeight: 16,
  },
  popularSection: {
    paddingHorizontal: isSmallScreen ? 15 : 20,
    paddingVertical: isSmallScreen ? 15 : 10,
  },
  popularHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: isSmallScreen ? 12 : 16,
  },
  popularSectionTitle: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: "600",
    color: "#333",
  },
  seeAllText: {
    fontSize: 13,
    color: '#1976D2',
    fontWeight: '600',
  },
  popularScroll: { paddingRight: 20, paddingBottom: 10 },
  popularCard: {
    width: isSmallScreen ? 140 : 150,
    borderRadius: 12,
    marginRight: isSmallScreen ? 12 : 14,
    overflow: 'hidden',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 1,
  },
  popularImage: { width: '100%', height: 100, resizeMode: 'cover' },
  popularImagePlaceholder: {
    width: '100%',
    height: 100,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  popularInfo: { padding: isSmallScreen ? 10 : 12 },
  popularName: { fontSize: 12, fontWeight: '600', marginBottom: 4 },
  popularPrice: { fontSize: 13, fontWeight: 'bold', marginBottom: 6 },
  popularBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  popularBadgeText: { fontSize: 10, color: '#FF5722', fontWeight: '600' },
  emptyPopular: {
    width: 200,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  emptyText: { fontSize: 12, marginTop: 8 },

});
