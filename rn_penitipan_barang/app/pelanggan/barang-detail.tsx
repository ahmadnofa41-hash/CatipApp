import React, { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  ActivityIndicator,
  Platform,
  useColorScheme,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { apiService, getImageUrl } from "../../services/api";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "../../components/Text";
import AdminHeader from "../../components/AdminHeader";
import { SkeletonDetailPage } from "../../components/SkeletonLoader";
import { useThemeColor } from "../../hooks/use-theme-color";

export default function BarangDetailScreen() {
  const { id } = useLocalSearchParams();
  const { token } = useAuth();
  const [barang, setBarang] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#1976D2', dark: '#3B82F6' }, 'tint');

  useEffect(() => {
    loadBarangDetail();
  }, [id]);

  const loadBarangDetail = async () => {
    try {
      setIsLoading(true);
      const data = await apiService.getBarangById(token, Number(id));
      setBarang(data);
    } catch (error) {
      console.error("Error loading barang detail:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (price) => {
    const num = Number(price) || 0;
    const formatted = num.toLocaleString("id-ID", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `Rp${formatted}`;
  };

  const getStokStatus = (stok) => {
    if (stok > 10) return { color: "#4CAF50", text: "Stok Aman" };
    if (stok > 0) return { color: "#FF9800", text: "Stok Menipis" };
    return { color: "#f44336", text: "Stok Habis" };
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <AdminHeader title="Detail Barang" borderBottom={true} />
        <SkeletonDetailPage />
      </View>
    );
  }

  if (!barang) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <AdminHeader title="Detail Barang" borderBottom={true} />
        <View style={styles.emptyContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={textSubduedColor} />
          <Text style={[styles.emptyText, { color: textSubduedColor }]}>Barang tidak ditemukan</Text>
        </View>
      </View>
    );
  }

  const imageUrl = getImageUrl(barang.foto);

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader title="Detail Barang" borderBottom={true} />
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Image */}
        <View style={[styles.imageContainer, { backgroundColor: surfaceSubduedColor }]}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.image} />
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
        <View style={[styles.mainInfoSection, { backgroundColor: surfaceColor, borderBottomColor: borderColor }]}>
          <Text style={[styles.productPrice, { color: textColor }]}>{formatPrice(barang.harga)}</Text>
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

        <View style={[styles.dividerFull, { backgroundColor: borderColor }]} />

        {/* Inventory Details Section */}
        <View style={[styles.sectionContainer, { borderBottomColor: borderColor }]}>
          <Text style={[styles.sectionHeader, { color: textColor }]}>Status Logistik</Text>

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
  container: { flex: 1 },
  content: { flex: 1 },
  imageContainer: {
    width: "100%",
    height: 320,
  },
  image: { width: "100%", height: "100%", resizeMode: "cover" },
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
  mainInfoSection: {
    paddingHorizontal: 24,
    paddingTop: 24,
    borderBottomWidth: 1,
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
    lineHeight: 32,
    paddingTop: Platform.OS === "ios" ? 10 : 4,
    includeFontPadding: false,
  },
  productName: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 4,
    lineHeight: 26,
    flex: 1,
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
  dividerFull: {
    height: 1,
  },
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
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 24,
    textAlign: "justify",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    marginTop: 15,
  },
});
