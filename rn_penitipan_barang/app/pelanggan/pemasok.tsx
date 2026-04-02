import React, { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Linking,
  Platform,
  StatusBar,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { apiService, getImageUrl } from "../../services/api";
import { useTheme } from "../../contexts/ThemeContext";
import { useThemeColor } from "../../hooks/use-theme-color";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "../../components/Text";
import AdminHeader from "../../components/AdminHeader";
import { SkeletonDetailPage } from "../../components/SkeletonLoader";
import EmptyState from '../../components/EmptyState';
const PRIMARY_BLUE = "#1976D2";
const SOFT_BLUE_LIGHT = "#E3F2FD";
const SOFT_BLUE_DARK = "#1E293B";

export default function PelangganPemasokScreen() {
  const { user, token } = useAuth();
  const [pemasok, setPemasok] = useState(null);
  const [pelanggan, setPelanggan] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const { isDark } = useTheme();

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const cardBg = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#1976D2', dark: '#3B82F6' }, 'tint');
  const softBlue = isDark ? SOFT_BLUE_DARK : SOFT_BLUE_LIGHT;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const userId = typeof user.id === 'string' ? parseInt(user.id) : user.id;
      if (isNaN(userId)) {
        console.error('Invalid user ID:', user.id);
        return;
      }
      const pelangganData = await apiService.getPelangganByUserId(token, userId);
      setPelanggan(pelangganData);

      if (pelangganData?.id_penitip) {
        const pemasokData = await apiService.getPemasokById(token, pelangganData.id_penitip);
        setPemasok(pemasokData);
      }
    } catch (error) {
      console.error("Error loading pemasok data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCall = (phone) => phone && Linking.openURL(`tel:${phone}`);

  const handleWhatsApp = (phone) => {
    if (phone) {
      const cleanPhone = phone.replace(/[^0-9]/g, "");
      const waPhone = cleanPhone.startsWith("0") ? "62" + cleanPhone.substring(1) : cleanPhone;
      Linking.openURL(`https://wa.me/${waPhone}`);
    }
  };

  const handleEmail = (email) => email && Linking.openURL(`mailto:${email}`);

  const handleOpenMaps = (address) => {
    if (!address) return;
    const encodedAddress = encodeURIComponent(address);
    const url = Platform.select({
      ios: `maps:0,0?q=${encodedAddress}`,
      android: `geo:0,0?q=${encodedAddress}`,
      default: `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`,
    });
    Linking.openURL(url);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <AdminHeader title="Data Pemasok" borderBottom={true} />
        <SkeletonDetailPage />
      </View>
    );
  }

  if (!pemasok) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <AdminHeader title="Data Pemasok" borderBottom={true} />
        <EmptyState
          icon="business-outline"
          title="Data pemasok tidak ditemukan"
          subtitle="Hubungi admin untuk mendapatkan informasi pemasok"
        />
      </View>
    );
  }

  const imageUrl = getImageUrl(pemasok.foto);

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <StatusBar barStyle="light-content" />
      <AdminHeader title="Pemasok" borderBottom={true} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={[styles.heroSection, { backgroundColor: primaryColor }]}>
          <Ionicons name="business" size={80} color="#FFF" />
        </View>

        {/* Info Card */}
        <View style={[styles.infoCard, { backgroundColor: cardBg, shadowColor: isDark ? "#000" : "#000" }]}>
          <Text style={[styles.pemasokName, { color: textColor }]}>{pemasok.nama}</Text>
          <View style={[styles.statusBadge, { backgroundColor: surfaceSubduedColor }]}>
            <Text style={[styles.statusText, { color: pemasok.status === "aktif" ? "#10B981" : "#EF4444" }]}>
              {pemasok.status === "aktif" ? "● Aktif" : "● Nonaktif"}
            </Text>
          </View>
          <View style={styles.quickStats}>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: textSubduedColor }]}>Jenis Kelamin</Text>
              <Text style={[styles.statValue, { color: textColor }]}>
                {pemasok.jenis_kelamin === "laki_laki" ? "Laki-laki" : "Perempuan"}
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: borderColor }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: textSubduedColor }]}>Tanggal Lahir</Text>
              <Text style={[styles.statValue, { color: textColor }]}>{formatDate(pemasok.tgl_lahir || "2023-01-01")}</Text>
            </View>
          </View>
        </View>

        {/* Contact Actions Section */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionHeader, { color: textSubduedColor }]}>Hubungi Pemasok</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity style={[styles.actionCard, { backgroundColor: cardBg, borderColor }]} onPress={() => handleWhatsApp(pemasok.no_telpon)}>
              <View style={[styles.iconCircle, { backgroundColor: isDark ? "#064E3B20" : "#DCFCE7" }]}>
                <Ionicons name="logo-whatsapp" size={24} color="#22C55E" />
              </View>
              <Text style={[styles.actionLabel, { color: textColor }]}>WhatsApp</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionCard, { backgroundColor: cardBg, borderColor }]} onPress={() => handleCall(pemasok.no_telpon)}>
              <View style={[styles.iconCircle, { backgroundColor: isDark ? "#0C4A6E20" : "#E0F2FE" }]}>
                <Ionicons name="call" size={24} color="#0EA5E9" />
              </View>
              <Text style={[styles.actionLabel, { color: textColor }]}>Telepon</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionCard, { backgroundColor: cardBg, borderColor }]} onPress={() => handleEmail(pemasok.email)}>
              <View style={[styles.iconCircle, { backgroundColor: isDark ? "#450A0A20" : "#FEE2E2" }]}>
                <Ionicons name="mail" size={24} color="#EF4444" />
              </View>
              <Text style={[styles.actionLabel, { color: textColor }]}>Email</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Detail Information */}
        <View style={[styles.detailsContainer, { backgroundColor: cardBg, borderColor }]}>
          <TouchableOpacity style={styles.detailItem} onPress={() => handleOpenMaps(pemasok.alamat)} activeOpacity={0.7}>
            <View style={[styles.detailIconBg, { backgroundColor: softBlue }]}>
              <Ionicons name="location-sharp" size={20} color={primaryColor} />
            </View>
            <View style={styles.detailTextContent}>
              <Text style={[styles.detailLabel, { color: textSubduedColor }]}>Alamat Kantor</Text>
              <Text style={[styles.detailValue, { color: textColor }]}>{pemasok.alamat || "Alamat belum diatur"}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={textSubduedColor} />
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1 },

  heroSection: {
    height: 180,
    justifyContent: "center",
    alignItems: "center",
  },

  infoCard: {
    marginHorizontal: 20,
    marginTop: -40,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  pemasokName: { fontSize: 22, fontWeight: "800", marginBottom: 15, textAlign: "center" },

  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 15,
  },
  statusText: { fontSize: 13, fontWeight: "600", textAlign: "center" },

  quickStats: {
    flexDirection: "row",

    paddingTop: 15,
    width: "100%",
  },
  statItem: { flex: 1, alignItems: "center" },
  statLabel: { fontSize: 11, marginBottom: 4 },
  statValue: { fontSize: 13, fontWeight: "700" },
  statDivider: { width: 1, height: "100%" },

  sectionContainer: { marginTop: 25, paddingHorizontal: 20 },
  sectionHeader: { fontSize: 14, fontWeight: "700", textTransform: "uppercase", letterSpacing: 1, marginBottom: 15 },

  actionGrid: { flexDirection: "row", gap: 12 },
  actionCard: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
  },
  iconCircle: { width: 45, height: 45, borderRadius: 22.5, justifyContent: "center", alignItems: "center", marginBottom: 8 },
  actionLabel: { fontSize: 12, fontWeight: "600" },

  detailsContainer: { marginTop: 25, marginHorizontal: 20, borderRadius: 8, padding: 20, borderWidth: 1 },
  detailItem: { flexDirection: "row", marginBottom: 10, alignItems: "center" },
  detailIconBg: { width: 40, height: 40, borderRadius: 10, justifyContent: "center", alignItems: "center", marginRight: 15 },
  detailTextContent: { flex: 1 },
  detailLabel: { fontSize: 12, marginBottom: 2 },
  detailValue: { fontSize: 14, fontWeight: "500", lineHeight: 20 },
});