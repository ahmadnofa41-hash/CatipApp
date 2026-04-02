import React, { useState, useEffect, useRef } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { apiService } from "../../services/api";
import { notificationService } from "../../services/notificationService";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "../../components/Text";
import { SkeletonMenuGrid } from "../../components/SkeletonLoader";
import { useLocationTracking } from "../../hooks/useLocationTracking";
import { useThemeColor } from "../../hooks/use-theme-color";

const { width: screenWidth } = Dimensions.get("window");

export default function PemasokDashboard() {
  const { user, token } = useAuth();
  const { isDark } = useTheme();
  const [stats, setStats] = useState({
    totalPelanggan: 0,
    totalRequestBarang: 0,
    totalTransaksi: 0,
  });
  const [pemasokName, setPemasokName] = useState("Pemasok");
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const pemasokIdRef = useRef<number | null>(null);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const headerBg = useThemeColor({}, 'background');
  const cardBg = useThemeColor({}, 'surface');
  const iconBtnBg = useThemeColor({ light: '#F1F5F9', dark: '#1E293B' }, 'surface');
  const iconColor = useThemeColor({}, 'text');

  // Enable location tracking untuk pemasok
  useLocationTracking({
    token,
    userId: user?.id || null,
    userType: 'pemasok',
    enabled: !!user?.id && !!token && user?.role === 'pemasok',
  });

  useEffect(() => {
    if (token && user) {
      loadStats();
      loadPemasokData();
      loadNotificationCount();
    }
  }, [token, user]);

  const loadNotificationCount = async () => {
    try {
      if (!token || !user?.id) return;

      // Ensure user.id is a number
      const userId = typeof user.id === 'string' ? parseInt(user.id) : user.id;
      if (isNaN(userId)) {
        console.error('Invalid user ID for notifications - not a number:', user.id);
        return;
      }

      // Hanya load notifikasi untuk pemasok
      if (user.role === 'pemasok') {
        await notificationService.loadNotificationsForPemasok(token, userId);
        setUnreadNotifications(notificationService.getUnreadCount());
      }
    } catch (error) {
      console.error('Error loading notification count:', error);
    }
  };

  const loadPemasokData = async () => {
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
      const data = await apiService.getPenitipByUserId(token, userId);
      
      if (data) {
        if (data.nama) setPemasokName(data.nama);
        if (data.id_penitip) pemasokIdRef.current = data.id_penitip;
      } else {
        console.log("Info: Profil pemasok belum lengkap atau belum dibuat");
        setPemasokName('Pemasok');
      }
    } catch (error) {
      console.log("Info: Profil pemasok belum lengkap atau belum dibuat");
      setPemasokName('Pemasok');
    }
  };

  const loadStats = async () => {
    try {
      if (!token) return;
      setIsLoadingStats(true);

      // Get pemasok profile first
      const userId = typeof user.id === 'string' ? parseInt(user.id) : user.id;
      if (isNaN(userId)) {
        console.error('Invalid user ID for stats:', user.id);
        setIsLoadingStats(false);
        return;
      }

      let pemasokData = null;
      try {
        pemasokData = await apiService.getPenitipByUserId(token, userId);
      } catch (error) {
        console.log('Pemasok profile not found, skipping stats filtering');
        setIsLoadingStats(false);
        return;
      }
      
      if (!pemasokData?.id_penitip) {
        console.log('Pemasok profile incomplete, skipping stats filtering');
        setIsLoadingStats(false);
        return;
      }

      const results = await Promise.allSettled([
        apiService.getAllRequestBarang(token),
        apiService.getAllPelanggan(token),
        apiService.getAllTransaksi(token),
      ]);

      // Filter request barang by pemasok_id (from pelanggan)
      const allRequestBarang = results[0].status === "fulfilled" ? results[0].value : [];
      const filteredRequestBarang = allRequestBarang.filter((r: any) => r.id_penitip === pemasokData.id_penitip && r.status !== 'draft');

      // Filter pelanggan by pemasok_id
      const allPelanggan = results[1].status === "fulfilled" ? results[1].value : [];
      const filteredPelanggan = allPelanggan.filter(p => p.id_penitip === pemasokData.id_penitip);

      // Filter transaksi by pemasok_id
      const allTransaksi = results[2].status === "fulfilled" ? results[2].value : [];
      const filteredTransaksi = allTransaksi.filter(t => t.pemasok_id === pemasokData.id_penitip);

      setStats({
        totalPelanggan: filteredPelanggan.length,
        totalRequestBarang: filteredRequestBarang.length,
        totalTransaksi: filteredTransaksi.length,
      });
    } catch (error) {
      console.error("Error stats:", error);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const menuItems = [
    { title: "Pelanggan", icon: "people", route: "/pemasok/pelanggan", color: "#64B5F6" },
    { title: "Barang", icon: "cube", route: "/pemasok/barang", color: "#42A5F5" },
    { title: "Permintaan", icon: "mail-open", route: "/pemasok/penerimaan-list", color: "#2196F3" },
    { title: "Transaksi", icon: "wallet", route: "/pemasok/transaksi", color: "#1976D2" },
    { title: "Laporan", icon: "document-text", route: "/pemasok/laporan", color: "#1565C0" },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={backgroundColor} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={[styles.header, { backgroundColor: headerBg }]}>
          <View style={styles.logoContainer}>
            <Image
              source={require("../../assets/images/logo-app.jpeg")}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <Text variant="h6" style={[styles.logoText, { color: textColor }]}>Catip App</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={() => router.push("/pemasok/notifications")} style={[styles.iconCircleBtn, { backgroundColor: iconBtnBg }]}>
              <Ionicons name="notifications-outline" size={20} color={iconColor} />
              {unreadNotifications > 0 && (
                <View style={[styles.notificationDot, { borderColor: iconBtnBg }]} />
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push("/pemasok/settings")} style={[styles.iconCircleBtn, { backgroundColor: iconBtnBg }]}>
              <Ionicons name="settings-outline" size={20} color={iconColor} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Profile Card - Modern Gradient Style */}
        <View style={styles.profileSection}>
          <View style={styles.mainProfileCard}>
            <View style={styles.profileTopRow}>
              <View>
                <Text style={styles.hiText}>Selamat Datang,</Text>
                <Text style={styles.nameText}>{pemasokName}</Text>
              </View>
            </View>
            <View style={styles.statsDivider} />
            <View style={styles.profileStatsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{stats.totalPelanggan}</Text>
                <Text style={styles.statLabel}>Pelanggan</Text>
              </View>
              <View style={styles.statSeparator} />
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{stats.totalRequestBarang}</Text>
                <Text style={styles.statLabel}>Request</Text>
              </View>
              <View style={styles.statSeparator} />
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{stats.totalTransaksi}</Text>
                <Text style={styles.statLabel}>Transaksi</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Main Menu Grid */}
        <View style={styles.menuSection}>
          <View style={styles.menuSectionHeaderRow}>
            <Text style={[styles.menuSectionTitle, { color: textColor }]}>Menu</Text>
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
                  onPress={() => router.push(item.route as any)}
                >
                  <View style={[styles.iconCircle, { backgroundColor: item.color }]}>
                    <Ionicons name={item.icon as any} size={24} color="white" />
                  </View>
                  <Text style={[styles.navLabel, { color: textColor }]}>{item.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Tracking Map Section - Redesigned */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Tracking</Text>
            <View />
          </View>

          <TouchableOpacity
            style={[styles.newTrackingCard, { backgroundColor: isDark ? surfaceSubduedColor : '#1E293B' }]}
            onPress={() => router.push("/pemasok/map-tracking")}
            activeOpacity={0.9}
          >
            {/* Visual Abstract Map Background */}
            <View style={styles.mapBgPattern}>
              <Ionicons name="map-outline" size={150} color="rgba(255,255,255,0.15)" style={styles.bgIcon} />
            </View>

            <View style={styles.trackingCardBody}>
              <View style={[styles.trackingIconCircle, { backgroundColor: isDark ? '#1E293B' : '#fff' }]}>
                <Ionicons name="location" size={28} color={primaryColor} />
              </View>
              <View style={styles.trackingInfo}>
                <Text style={styles.trackingTitle}>Tracking Lokasi Toko</Text>
                <Text style={styles.trackingSub}>Klik untuk melihat lokasi toko pelanggan lewat peta</Text>
              </View>
              <Ionicons name="chevron-forward-circle" size={32} color="rgba(255,255,255,0.5)" />
            </View>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 30 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 37 : (Platform.OS === 'ios' ? 10 : 15),
    paddingBottom: 10,
  },
  logoContainer: { flexDirection: "row", alignItems: "center" },
  logoImage: { width: 22, height: 22, borderRadius: 6 },
  logoText: { fontSize: 18, fontWeight: "bold", marginLeft: 8 },
  headerActions: { flexDirection: "row", gap: 10 },
  iconCircleBtn: {
    padding: 8,
    borderRadius: 12,
    position: 'relative'
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    backgroundColor: '#FF4444',
    borderRadius: 4,
    borderWidth: 1,
  },

  // Profile Section
  profileSection: { paddingHorizontal: 20, paddingTop: 5, paddingBottom: 10 },
  mainProfileCard: {
    backgroundColor: "#2196F3",
    borderRadius: 24,
    padding: 20,
    elevation: 4,
    shadowColor: "#2196F3",
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  profileTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  hiText: { color: "rgba(255,255,255,0.8)", fontSize: 13 },
  nameText: { color: "#fff", fontSize: 18, fontWeight: "bold", flexShrink: 1, flexWrap: 'wrap', marginTop: 2 },
  avatarMini: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  statsDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.15)', marginVertical: 8 },
  profileStatsRow: { flexDirection: 'row', justifyContent: 'space-evenly', paddingTop: 8 },
  statBox: { alignItems: 'center', flex: 1 },
  statValue: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  statLabel: { color: "rgba(255,255,255,0.7)", fontSize: 11, marginTop: 2 },
  statSeparator: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.15)' },

  // Tracking Card Section
  sectionContainer: {
    paddingHorizontal: 20,
    paddingVertical: Platform.OS === 'ios' ? 18 : 16
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Platform.OS === 'ios' ? 14 : 12
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 0 },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#10B981', marginRight: 5 },
  liveText: { fontSize: 10, fontWeight: '800' },

  newTrackingCard: {
    height: Platform.OS === 'ios' ? 130 : 120,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative'
  },
  mapBgPattern: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  bgIcon: { position: 'absolute', right: -20, bottom: -40 },
  trackingCardBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Platform.OS === 'ios' ? 22 : 20,
    zIndex: 2
  },
  trackingIconCircle: {
    width: Platform.OS === 'ios' ? 58 : 54,
    height: Platform.OS === 'ios' ? 58 : 54,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15
  },
  trackingInfo: { flex: 1 },
  trackingTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  trackingSub: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 2, lineHeight: 16 },

  // Menu Section
  menuSection: { paddingHorizontal: 20, paddingVertical: 16 },
  menuSectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 0 },
  menuSectionHeaderRow: {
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
  iconCircle: {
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
    elevation: 3
  },
  navLabel: { fontSize: 11, fontWeight: '500', textAlign: 'center' },

  // Info Section
  infoSection: { paddingHorizontal: 20, paddingVertical: 16 },
  helpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2
  },
  helpIconBg: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  helpContent: { flex: 1, marginLeft: 15 },
  helpText: { fontSize: 14, fontWeight: '600' },
  helpSub: { fontSize: 11, marginTop: 2 }
});