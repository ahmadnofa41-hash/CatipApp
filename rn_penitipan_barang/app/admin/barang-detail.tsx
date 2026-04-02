import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  StyleSheet,
  Platform,
  useColorScheme
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { useAlert } from "../../contexts/AlertContext";
import { apiService, getImageUrl } from "../../services/api";
import { Text } from "../../components/Text";
import AdminHeader from "../../components/AdminHeader";
import { SkeletonDetailPage } from '../../components/SkeletonLoader';
import { useThemeColor } from "../../hooks/use-theme-color";

interface Barang {
  id_barang: number;
  nama: string;
  harga: number;
  stok: number;
  kategori?: string;
  deskripsi?: string;
  foto?: string;
  status?: string;
}

export default function BarangDetailScreen() {
  const { barangId } = useLocalSearchParams();
  const { token } = useAuth();
  const { showAlert } = useAlert();
  const [barang, setBarang] = useState<Barang | null>(null);
  const [loading, setLoading] = useState(true);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#6B7280', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#4F46E5', dark: '#818CF8' }, 'tint');
  const priceColor = useThemeColor({ light: '#1E293B', dark: '#F1F5F9' }, 'text');
  const dividerColor = useThemeColor({ light: '#F1F5F9', dark: '#334155' }, 'border');

  useEffect(() => {
    if (barangId && token) {
      loadBarangDetail();
    }
  }, [barangId, token]);

  const loadBarangDetail = async () => {
    try {
      setLoading(true);
      const data = await apiService.getBarangById(token, Number(barangId));
      setBarang(data);
    } catch (error) {
      showAlert({
        title: "Error",
        message: "Gagal memuat detail barang",
        type: "error",
      });
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    const num = Number(amount) || 0;
    const formatted = num.toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `Rp${formatted}`;
  };

  const getStokStatus = (stok: number) => {
    if (stok > 10) return { color: "#4CAF50", text: "Stok Aman" };
    if (stok > 0) return { color: "#FF9800", text: "Stok Menipis" };
    return { color: "#f44336", text: "Stok Habis" };
  };

  if (loading || !barang) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <AdminHeader
          title="Detail Barang"
          showBackButton={true}
          onBackPress={() => router.back()}
          borderBottom={true}
        />
        <SkeletonDetailPage />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader
        title="Detail Barang"
        showBackButton={true}
        onBackPress={() => router.back()}
        borderBottom={true}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Media Section */}
        <View style={[styles.imageContainer, { backgroundColor: surfaceSubduedColor }]}>
          {barang.foto ? (
            <Image
              source={{ uri: getImageUrl(barang.foto) }}
              style={styles.productImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="cube-outline" size={64} color={textSubduedColor} />
              <Text style={[styles.placeholderText, { color: textSubduedColor }]}>
                Pratinjau produk tidak tersedia
              </Text>
            </View>
          )}
        </View>

        {/* Primary Information Section */}
        <View style={[styles.mainInfoSection, { backgroundColor: surfaceColor, borderTopColor: borderColor, borderBottomColor: borderColor }]}>
          <Text style={[styles.productPrice, { color: priceColor }]}>
            {formatCurrency(barang.harga)}
          </Text>
          <View style={styles.productInfo}>
            <Text style={[styles.productName, { color: textColor }]}>{barang.nama}</Text>
            {barang.kategori && (
              <View style={styles.categoryBadge}>
                <Ionicons name="pricetag-outline" size={12} color={primaryColor} />
                <Text style={[styles.categoryText, { color: primaryColor }]}>
                  {barang.kategori.toUpperCase()}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Inventory Details Section */}
        <View style={[styles.sectionContainer, { borderBottomColor: borderColor }]}>
          <Text style={[styles.sectionHeader, { color: textColor }]}>Status Logistik</Text>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: textSubduedColor }]}>Status Barang</Text>
            <View style={[styles.statusBadge, { backgroundColor: surfaceSubduedColor }]}>
              <Ionicons
                name={barang.status === 'aktif' ? 'checkmark-circle' : 'close-circle'}
                size={16}
                color={barang.status === 'aktif' ? '#10B981' : '#EF4444'}
              />
              <Text style={[
                styles.statusBadgeText,
                { color: barang.status === 'aktif' ? '#10B981' : '#EF4444' }
              ]}>
                {barang.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
              </Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: textSubduedColor }]}>Ketersediaan Stok</Text>
            <View style={styles.statusWrapper}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: getStokStatus(barang.stok).color },
                ]}
              />
              <Text
                style={[
                  styles.statusValue,
                  { color: getStokStatus(barang.stok).color },
                ]}
              >
                {barang.stok} Unit ({getStokStatus(barang.stok).text})
              </Text>
            </View>
          </View>
        </View>

        {/* Description Section */}
        {barang.deskripsi && (
          <View style={[styles.sectionContainer, { borderBottomColor: borderColor }]}>
            <Text style={[styles.sectionHeader, { color: textColor }]}>Deskripsi Produk</Text>
            <Text style={[styles.descriptionText, { color: textSubduedColor }]}>{barang.deskripsi}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  // Image Section
  imageContainer: {
    width: "100%",
    height: 320,
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    fontSize: 14,
    marginTop: 12,
    fontWeight: "500",
  },
  // Info Utama
  mainInfoSection: {
    paddingHorizontal: 24,
    paddingTop: 24,
    borderBottomWidth: 1,
    borderTopWidth: 1,
  },
  productInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 10,
  },
  productPrice: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 8,
    lineHeight: 32,      // Memberikan ruang vertikal yang cukup (fontSize + ~6)
    paddingTop: Platform.OS === 'ios' ? 5 : 4,       // Memberikan 'napas' ekstra di bagian atas khusus iOS
    includeFontPadding: false, // Mematikan padding bawaan Android agar tetap konsisten
  },
  productName: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 4,
    lineHeight: 26,
    flex: 1,
  },
  metaRow: {
    alignItems: "flex-end",
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "700",
  },
  idContainer: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  idLabel: {
    fontSize: 11,
    color: "#6B7280",
    fontWeight: "700",
  },
  // Sections
  sectionContainer: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: "400",
  },
  detailValueText: {
    fontSize: 14,
    fontWeight: "500",
  },
  statusWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 24,
    textAlign: "justify",
  },
  // Footer
  footer: {
    padding: 20,
    paddingBottom: 30, // Penyesuaian untuk safe area bawah
  },
  primaryButton: {
    backgroundColor: "#111827", // Hitam elegan/profesional
    height: 52,
    borderRadius: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },
  dividerLine: {
    height: 1,
  },
});
