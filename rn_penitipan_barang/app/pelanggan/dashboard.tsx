import React, { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet,
  SafeAreaView,
  Platform,
  StatusBar,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { apiService, getImageUrl } from "../../services/api";
import { notificationService } from "../../services/notificationService";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "../../components/Text";
import { SkeletonMenuGrid } from "../../components/SkeletonLoader";
import { useLocationTracking } from "../../hooks/useLocationTracking";
import { useThemeColor } from "../../hooks/use-theme-color";
import {
  SCREEN_SIZES,
  getResponsivePadding,
  getResponsiveFontSize,
  getHeaderPadding,
} from "../../utils/responsive";

const headerPadding = getHeaderPadding();
const isSmallScreen = SCREEN_SIZES.SMALL;

export default function PelangganDashboard() {
  const { user, token } = useAuth();
  const { isDark } = useTheme();
  const [stats, setStats] = useState({
    totalBarang: 0,
    totalRequestBarang: 0,
    totalTransaksi: 0,
  });
  const [popularBarang, setPopularBarang] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [pelangganName, setPelangganName] = useState("Pelanggan");

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#1976D2', dark: '#3B82F6' }, 'tint');
  const orangeColor = '#FF5722';
  const statsCardBg = useThemeColor({ light: '#FFFFFF', dark: '#1E293B' }, 'surface');

  // Enable location tracking untuk pelanggan (hanya jika role = pelanggan)
  useLocationTracking({
    token,
    userId: user?.id || null,
    userType: 'pelanggan',
    enabled: !!user?.id && !!token && user?.role === 'pelanggan',
  });

  useEffect(() => {
    if (token && user) {
      loadStats();
      loadNotificationCount();
      loadPelangganProfile();
      loadPopularBarang();
    }
  }, [token, user]);

  const loadPelangganProfile = async () => {
    try {
      console.log('🔍 Debug user data:', { user, token: token ? 'exists' : 'null' });
      console.log('🔍 User ID type:', typeof user?.id, 'Value:', user?.id);

      if (!token || !user?.id) {
        console.error('Missing token or user ID:', { token: !!token, userId: user?.id });
        return;
      }

      // Ensure user.id is a number
      const userId = typeof user.id === 'string' ? parseInt(user.id) : user.id;
      if (isNaN(userId)) {
        console.error('Invalid user ID - not a number:', user.id);
        return;
      }

      console.log('🔍 Making API call with userId:', userId);
      const pelanggan = await apiService.getPelangganByUserId(token, userId);
      if (pelanggan?.nama) {
        setPelangganName(pelanggan.nama);
      }
    } catch (error) {
      console.log("Info: Profil pelanggan belum lengkap atau belum dibuat");
      setPelangganName('Pelanggan');
    }
  };

  const loadNotificationCount = async () => {
    try {
      if (!token || !user?.id) {
        console.error('Missing token or user ID for notifications:', { token: !!token, userId: user?.id });
        return;
      }

      // Ensure user.id is a number
      const userId = typeof user.id === 'string' ? parseInt(user.id) : user.id;
      if (isNaN(userId)) {
        console.error('Invalid user ID for notifications - not a number:', user.id);
        return;
      }

      // Hanya load notifikasi untuk pelanggan
      if (user.role === 'pelanggan') {
        await notificationService.loadNotificationsForPelanggan(token, userId);
        setUnreadNotifications(notificationService.getUnreadCount());
      }
    } catch (error) {
      console.error("Error loading notification count:", error);
    }
  };

  const loadStats = async () => {
    try {
      if (!token) return;
      setIsLoadingStats(true);

      const results = await Promise.allSettled([
        apiService.getAllBarang(token),
        apiService.getAllRequestBarang(token),
        apiService.getAllTransaksi(token),
      ]);

      const barang = results[0].status === "fulfilled" ? results[0].value : [];
      const requestBarang = results[1].status === "fulfilled" ? results[1].value : [];
      const transaksi = results[2].status === "fulfilled" ? results[2].value : [];

      setStats({
        totalBarang: barang.length,
        totalRequestBarang: requestBarang.length,
        totalTransaksi: transaksi.length,
      });
    } catch (error) {
      console.error("Error stats:", error);
      setStats({
        totalBarang: 0,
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
      const latest = await apiService.getLatestBarang(token, 5);
      setPopularBarang(latest);
    } catch (error) {
      console.error("Error loading latest barang:", error);
      setPopularBarang([]);
    }
  };

  const formatCurrency = (amount: number) => {
    const num = Number(amount) || 0;
    return `Rp${num.toLocaleString('id-ID')}`;
  };

  const menuItems = [
    { title: "Permintaan", icon: "add-circle", route: "/pelanggan/request-barang", color: "#64B5F6" },
    { title: "Barang", icon: "cube", route: "/pelanggan/barang", color: "#42A5F5" },
    { title: "Transaksi", icon: "receipt", route: "/pelanggan/transaksi", color: "#2196F3" },
    { title: "Laporan", icon: "bar-chart", route: "/pelanggan/laporan", color: "#1976D2" },
  ];

  return (
    <View style={[styles.wrapper, { backgroundColor: primaryColor }]}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={[styles.container, { backgroundColor }]}>
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* TOP BLUE SECTION */}
          <View style={[styles.topSection, { backgroundColor: primaryColor }]}>
            <View style={styles.header}>
              <View style={styles.userInfo}>
                <Text style={styles.hiText}>Selamat Datang,</Text>
                <Text variant="h5" style={styles.nameText}>{pelangganName}</Text>
              </View>
              <View style={styles.headerActions}>
                <TouchableOpacity onPress={() => router.push("/pelanggan/notifications")} style={styles.actionBtn}>
                  <Ionicons name="notifications" size={22} color="white" />
                  {unreadNotifications > 0 && <View style={styles.dot} />}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.push("/pelanggan/settings")} style={styles.actionBtn}>
                  <Ionicons name="settings" size={22} color="white" />
                </TouchableOpacity>
              </View>
            </View>

            {/* FLOATING STATS CARD */}
            <View style={[styles.statsFloatingCard, { backgroundColor: statsCardBg, shadowColor: isDark ? '#000' : '#000' }]}>
              <View style={styles.statItem}>
                <Text style={[styles.statVal, { color: primaryColor }]}>{stats.totalRequestBarang}</Text>
                <Text style={[styles.statLab, { color: textSubduedColor }]}>Permintaan</Text>
              </View>
              <View style={[styles.divider, { backgroundColor: borderColor }]} />
              <View style={styles.statItem}>
                <Text style={[styles.statVal, { color: primaryColor }]}>{stats.totalTransaksi}</Text>
                <Text style={[styles.statLab, { color: textSubduedColor }]}>Transaksi</Text>
              </View>
            </View>
          </View>

          {/* CONTENT SECTION */}
          <View style={styles.content}>
            {/* MENU GRID */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionTitle, { color: textColor }]}>Menu</Text>
                <View />
              </View>
              {isLoadingStats ? (
                <SkeletonMenuGrid />
              ) : (
                <View style={styles.menuGrid}>
                  {menuItems.map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.menuItem}
                      onPress={() => router.push(item.route)}
                    >
                      <View style={[styles.iconBox, { backgroundColor: item.color }]}>
                        <Ionicons name={item.icon} size={24} color="white" />
                      </View>
                      <Text style={[styles.menuText, { color: textColor }]}>{item.title}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* PEMASOK CARD */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionTitle, { color: textColor }]}>Mitra</Text>
                <View />
              </View>
              <TouchableOpacity
                style={[styles.pemasokCard, { backgroundColor: isDark ? '#1E3A8A' : '#0D47A1' }]}
                onPress={() => router.push("/pelanggan/pemasok")}
                activeOpacity={0.9}
              >
                <View style={styles.pemasokLeft}>
                  <View style={[styles.pemasokIconCircle, { backgroundColor: surfaceColor }]}>
                    <Ionicons name="business" size={28} color={isDark ? primaryColor : "#0D47A1"} />
                  </View>
                  <View style={styles.pemasokTextContainer}>
                    <Text style={styles.pemasokTitle}>Pemasok</Text>
                    <Text style={styles.pemasokSub} numberOfLines={2}>Lihat informasi pemasok Anda</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward-circle" size={32} color="rgba(255,255,255,0.5)" />
              </TouchableOpacity>
            </View>

            {/* BARANG TERBARU */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionTitle, { color: textColor }]}>Barang Terbaru</Text>
                <TouchableOpacity onPress={() => router.push("/pelanggan/barang")}>
                  <Text style={[styles.seeAllText, { color: primaryColor }]}>Lihat Semua</Text>
                </TouchableOpacity>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.popularScroll}>
                {popularBarang.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.popularCard, { backgroundColor: surfaceColor, borderColor }]}
                    onPress={() => router.push(`/pelanggan/barang-detail?id=${item.id_barang}`)}
                  >
                    {item.foto ? (
                      <Image source={{ uri: getImageUrl(item.foto) }} style={styles.popularImage} />
                    ) : (
                      <View style={[styles.popularImagePlaceholder, { backgroundColor: surfaceSubduedColor }]}>
                        <Ionicons name="cube-outline" size={32} color={textSubduedColor} />
                      </View>
                    )}
                    <View style={styles.popularInfo}>
                      <Text style={[styles.popularName, { color: textColor }]} numberOfLines={2}>{item.nama}</Text>
                      <Text style={[styles.popularPrice, { color: orangeColor }]}>{formatCurrency(item.harga)}</Text>
                      <View style={[styles.popularBadge, { backgroundColor: isDark ? '#1E293B' : '#E3F2FD' }]}>
                        <Ionicons name="time" size={12} color={primaryColor} />
                        <Text style={[styles.popularBadgeText, { color: primaryColor }]}>Baru</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
                {popularBarang.length === 0 && (
                  <View style={[styles.emptyPopular, { backgroundColor: surfaceSubduedColor }]}>
                    <Ionicons name="cube-outline" size={40} color={textSubduedColor} />
                    <Text style={[styles.emptyText, { color: textSubduedColor }]}>Belum ada data</Text>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  container: { flex: 1 },

  // Header & Stats
  topSection: {
    paddingTop: Platform.OS === 'android' ? 50 : (Platform.OS === 'ios' ? headerPadding.paddingTop - 10 : headerPadding.paddingTop),
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    minHeight: 180,
    position: 'relative',
    marginBottom: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: { flex: 1 },
  hiText: { color: "rgba(255,255,255,0.7)", fontSize: 14 },
  nameText: { color: "white", fontWeight: "bold", fontSize: 20 },
  headerActions: { flexDirection: 'row', gap: 10 },
  actionBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: 8,
    borderRadius: 12
  },
  dot: {
    position: 'absolute', top: 8, right: 8,
    width: 8, height: 8, backgroundColor: '#FF5252',
    borderRadius: 4, borderWidth: 1, borderColor: '#1976D2'
  },

  statsFloatingCard: {
    position: 'absolute',
    bottom: -40,
    left: 20,
    right: 20,
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
  },
  statItem: { alignItems: 'center', flex: 1 },
  statVal: { fontSize: 20, fontWeight: 'bold' },
  statLab: { fontSize: 12, marginTop: 2 },
  divider: { width: 1, height: '80%' },

  // Content
  content: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 12 : 8
  },
  section: {
    marginBottom: Platform.OS === 'ios' ? 28 : 24
  },
  sectionContainer: {
    marginBottom: Platform.OS === 'ios' ? 28 : 24
  },
  sectionTitle: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: "600",
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Platform.OS === 'ios' ? 14 : 12,
  },

  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  menuItem: {
    width: '25%',
    alignItems: 'center',
    marginBottom: Platform.OS === 'ios' ? 12 : 8,
  },
  iconBox: {
    width: Platform.OS === 'ios' ? 60 : 56,
    height: Platform.OS === 'ios' ? 60 : 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Platform.OS === 'ios' ? 8 : 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  menuText: { fontSize: 11, textAlign: 'center', fontWeight: '500' },

  pemasokCard: {
    borderRadius: 24,
    height: Platform.OS === 'ios' ? 130 : 120,
    padding: Platform.OS === 'ios' ? 22 : 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  pemasokLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, paddingRight: 12 },
  pemasokTextContainer: { flex: 1 },
  pemasokIconCircle: {
    width: Platform.OS === 'ios' ? 58 : 54,
    height: Platform.OS === 'ios' ? 58 : 54,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center'
  },
  pemasokTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  pemasokSub: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 2, lineHeight: 16 },

  // Popular Barang
  popularScroll: { paddingRight: 20, paddingBottom: 10 },
  popularCard: {
    width: Platform.OS === 'ios' ? 150 : 140,
    borderRadius: 12,
    marginRight: Platform.OS === 'ios' ? 14 : 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F1F5F9',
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  popularInfo: { padding: Platform.OS === 'ios' ? 12 : 10 },
  popularName: { fontSize: 12, fontWeight: '600', marginBottom: 4 },
  popularPrice: { fontSize: 13, fontWeight: 'bold', marginBottom: 6 },
  popularBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  popularBadgeText: { fontSize: 10, fontWeight: '600' },
  emptyPopular: {
    width: 200,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  emptyText: { fontSize: 12, marginTop: 8 },
  seeAllText: { fontSize: 13, fontWeight: '600' },
});