import React, { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Image,
  TextInput,
  RefreshControl,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { apiService, getImageUrl } from "../../services/api";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "../../components/Text";
import AdminHeader from "../../components/AdminHeader";
import { SkeletonBarangGrid } from "../../components/SkeletonLoader";
import EmptyState from '../../components/EmptyState';
import { useThemeColor } from "../../hooks/use-theme-color";

export default function PelangganBarangScreen() {
  const { token } = useAuth();
  const { isDark } = useTheme();
  const [barangList, setBarangList] = useState([]);
  const [filteredBarang, setFilteredBarang] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const orangeColor = '#FF5722';

  useEffect(() => {
    loadBarang();
  }, []);

  useEffect(() => {
    filterBarang();
  }, [searchQuery, barangList]);

  const loadBarang = async () => {
    try {
      setIsLoading(true);
      const allBarang = await apiService.getAllBarang(token);
      setBarangList(allBarang || []);
    } catch (error) {
      console.error("Error loading barang:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBarang();
    setRefreshing(false);
  };

  const filterBarang = () => {
    if (!searchQuery.trim()) {
      setFilteredBarang(barangList);
      return;
    }
    const filtered = barangList.filter((item) =>
      item.nama.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredBarang(filtered);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const renderBarang = ({ item, index }) => {
    const imageUrl = getImageUrl(item.foto);

    return (
      <TouchableOpacity
        style={[styles.productCard, { backgroundColor: surfaceColor, borderColor }, index % 2 === 1 && styles.productCardRight]}
        onPress={() => router.push(`/pelanggan/barang-detail?id=${item.id_barang}`)}
        activeOpacity={0.8}
      >
        <View style={styles.imageContainer}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.productImage} />
          ) : (
            <View style={[styles.placeholderImage, { backgroundColor: surfaceSubduedColor }]}>
              <Ionicons name="cube-outline" size={40} color={textSubduedColor} />
            </View>
          )}
        </View>

        <View style={styles.productInfo}>
          <Text variant="body2" style={[styles.productName, { color: textColor }]} numberOfLines={2}>
            {item.nama}
          </Text>

          <View style={styles.priceContainer}>
            <Text variant="body1" style={[styles.productPrice, { color: orangeColor }]}>
              {formatPrice(item.harga)}
            </Text>
          </View>

          <View style={styles.stockContainer}>
            <View
              style={[
                styles.stockBadge,
                {
                  backgroundColor:
                    item.stok > 10
                      ? (isDark ? "#1C2D1C" : "#E8F5E8")
                      : item.stok > 0
                        ? (isDark ? "#2D241C" : "#FFF3E0")
                        : (isDark ? "#2D1C1C" : "#FFEBEE"),
                },
              ]}
            >
              <Text
                variant="caption"
                style={[
                  styles.stockText,
                  {
                    color:
                      item.stok > 10
                        ? "#4CAF50"
                        : item.stok > 0
                          ? "#FF9800"
                          : "#f44336",
                  },
                ]}
              >
                Stok: {item.stok}
              </Text>
            </View>
          </View>

          {item.kategori && (
            <Text variant="caption" style={[styles.categoryText, { color: textSubduedColor }]} numberOfLines={1}>
              {item.kategori}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader title="Barang" borderBottom={true} />

      {/* Search Bar */}
      <View style={[styles.filterContainer, { backgroundColor }]}>
        <View style={[styles.searchContainer, { backgroundColor: surfaceColor, borderColor }, isSearchFocused && { borderColor: primaryColor }]}>
          <Ionicons name="search" size={20} color={textSubduedColor} />
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            placeholder="Cari Barang"
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={textSubduedColor}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color={textSubduedColor} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Content */}
      {isLoading ? (
        <SkeletonBarangGrid />
      ) : (
        <FlatList
          data={filteredBarang}
          renderItem={renderBarang}
          keyExtractor={(item) => item.id_barang.toString()}
          numColumns={2}
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={styles.row}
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
              icon="cube-outline"
              title={searchQuery ? "Barang tidak ditemukan" : "Belum ada barang"}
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
    paddingBottom: 0,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginVertical: 13,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  row: {
    justifyContent: "space-between",
  },
  productCard: {
    borderRadius: 20,
    marginBottom: 12,
    width: "48%",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 1,
  },
  productCardRight: {
    marginLeft: "4%",
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    height: 140,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: "hidden",
  },
  productImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  placeholderImage: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    marginBottom: 0,
    fontSize: 12,
  },
  priceContainer: {
    marginBottom: 4,
    marginTop: 0,
  },
  productPrice: {
    fontWeight: "600",
  },
  stockContainer: {
    marginBottom: 6,
  },
  stockBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  stockText: {
    fontSize: 10,
  },
  categoryText: {
    fontSize: 10,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 50,
    width: "100%",
  },
  emptyText: {
    color: "#666",
    marginTop: 10,
  },
});
