import React, { useState, useEffect, useRef } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Image,
  Modal,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useColorScheme } from "react-native";
import { useAuth } from "../../contexts/AuthContext";
import { useAlert } from "../../contexts/AlertContext";
import { apiService, getImageUrl } from "../../services/api";
import { useThemeColor } from "../../hooks/use-theme-color";
import { Text } from "../../components/Text";
import AdminHeader from "../../components/AdminHeader";
import { SkeletonDetailPage } from '../../components/SkeletonLoader';
import { MapView, Marker } from "../../components/MapViewWrapper";

export default function TransaksiDetailScreen() {
  const { transaksiId } = useLocalSearchParams();
  const { token } = useAuth();
  const { showAlert } = useAlert();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#94A3B8', dark: '#64748B' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const successColor = useThemeColor({}, 'success');

  const [transaksi, setTransaksi] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showImageModal, setShowImageModal] = useState(false);
  const mapRef = useRef(null);

  useEffect(() => {
    if (transaksiId && token) loadTransaksiDetail();
  }, [transaksiId, token]);

  const loadTransaksiDetail = async () => {
    try {
      setLoading(true);
      const data = await apiService.getTransaksiById(
        token,
        Number(transaksiId),
      );
      console.log('📍 Transaksi Detail Data:', data);
      console.log('📍 Pemasok Latitude:', data.pemasok_latitude);
      console.log('📍 Pemasok Longitude:', data.pemasok_longitude);
      setTransaksi(data);
    } catch (error) {
      showAlert({
        title: "Error",
        message: "Gagal memuat detail transaksi",
        type: "error",
      });
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    const num = Number(amount) || 0;
    const formatted = num.toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `Rp${formatted}`;
  };

  const getStatusPengantaranText = (status) => {
    switch (status) {
      case 'belum_diantar': return 'Belum Diantar';
      case 'dalam_perjalanan': return 'Dalam Perjalanan';
      case 'selesai': return 'Selesai';
      default: return status;
    }
  };

  if (loading || !transaksi) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <AdminHeader
          title="Detail Transaksi"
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
        title="Detail Transaksi"
        showBackButton={true}
        onBackPress={() => router.back()}
        borderBottom={true}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={styles.contentBody}>
          <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>INFORMASI TRANSAKSI</Text>
          <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
            <DetailRow
              icon="business-outline"
              label="Toko"
              value={transaksi.nama_toko || "-"}
              textColor={textColor}
              textSubduedColor={textSubduedColor}
              borderColor={borderColor}
              surfaceSubduedColor={surfaceSubduedColor}
              primaryColor={primaryColor}
            />
            <View style={[styles.lineDivider, { backgroundColor: borderColor }]} />
            <DetailRow
              icon="calendar-outline"
              label="Tanggal Transaksi"
              value={new Date(transaksi.tgl_transaksi).toLocaleDateString(
                "id-ID",
                { day: "2-digit", month: "long", year: "numeric" },
              )}
              textColor={textColor}
              textSubduedColor={textSubduedColor}
              borderColor={borderColor}
              surfaceSubduedColor={surfaceSubduedColor}
              primaryColor={primaryColor}
            />
            <View style={[styles.lineDivider, { backgroundColor: borderColor }]} />
            <DetailRow
              icon="storefront-outline"
              label="Pemasok"
              value={transaksi.pemasok_nama || "-"}
              textColor={textColor}
              textSubduedColor={textSubduedColor}
              borderColor={borderColor}
              surfaceSubduedColor={surfaceSubduedColor}
              primaryColor={primaryColor}
            />
            <View style={[styles.lineDivider, { backgroundColor: borderColor }]} />
            <DetailRow
              icon="person-outline"
              label="Pelanggan"
              value={transaksi.pelanggan_nama || "-"}
              textColor={textColor}
              textSubduedColor={textSubduedColor}
              borderColor={borderColor}
              surfaceSubduedColor={surfaceSubduedColor}
              primaryColor={primaryColor}
            />
            {transaksi.status_pengantaran === 'selesai' && (
              <>
                <View style={[styles.lineDivider, { backgroundColor: borderColor }]} />
                <View style={styles.detailItemRow}>
                  <View style={[styles.iconBackground, { backgroundColor: surfaceSubduedColor, borderColor }]}>
                    <Ionicons name="car-outline" size={18} color={primaryColor} />
                  </View>
                  <View style={styles.detailTextContent}>
                    <Text style={[styles.itemLabel, { color: textSubduedColor }]}>Status Pengantaran</Text>
                    <View style={[styles.statusBadge, { backgroundColor: isDark ? 'rgba(76, 175, 80, 0.2)' : '#4CAF5015', alignSelf: 'flex-start', marginTop: 4 }]}>
                      <View style={[styles.statusDot, { backgroundColor: successColor }]} />
                      <Text style={[styles.statusText, { color: successColor }]}>
                        Selesai
                      </Text>
                    </View>
                  </View>
                </View>
              </>
            )}
            {transaksi.status_pengantaran === 'selesai' && transaksi.status === 'paid' && (
              <>
                <View style={[styles.lineDivider, { backgroundColor: borderColor }]} />
                <View style={styles.detailItemRow}>
                  <View style={[styles.iconBackground, { backgroundColor: surfaceSubduedColor, borderColor }]}>
                    <Ionicons name="cash-outline" size={18} color={primaryColor} />
                  </View>
                  <View style={styles.detailTextContent}>
                    <Text style={[styles.itemLabel, { color: textSubduedColor }]}>Status Transaksi</Text>
                    <View style={[styles.statusBadge, { backgroundColor: isDark ? 'rgba(76, 175, 80, 0.2)' : '#4CAF5015', alignSelf: 'flex-start', marginTop: 4 }]}>
                      <View style={[styles.statusDot, { backgroundColor: successColor }]} />
                      <Text style={[styles.statusText, { color: successColor }]}>
                        Selesai
                      </Text>
                    </View>
                  </View>
                </View>
              </>
            )}
          </View>

          <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>DETAIL ITEM</Text>
          <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
            {transaksi.items && transaksi.items.length > 0 ? (
              transaksi.items.map((item, index) => (
                <View key={`item-${item.id_transaksi_items || item.id_transaksi_item || index}`}>
                  {index > 0 && <View style={[styles.lineDivider, { backgroundColor: borderColor }]} />}
                  <View style={styles.itemRow}>
                    <View style={styles.itemInfo}>
                      <Text style={[styles.itemName, { color: textColor }]}>{item.barang_nama}</Text>
                      <Text style={[styles.itemQty, { color: textSubduedColor }]}>
                        {item.jumlah_dibutuhkan}x {formatCurrency(item.harga)}
                      </Text>
                    </View>
                    <Text style={[styles.itemTotal, { color: textColor }]}>
                      {formatCurrency(item.jumlah_dibutuhkan * item.harga)}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <Text style={[styles.noItems, { color: textSubduedColor }]}>Tidak ada item</Text>
            )}
          </View>

          <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>TOTAL</Text>
          <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
            <View style={styles.detailItemRow}>
              <View
                style={[styles.iconBackground, { backgroundColor: isDark ? 'rgba(33, 150, 243, 0.2)' : "#EEF2FF", borderColor }]}
              >
                <Ionicons name="calculator-outline" size={18} color={primaryColor} />
              </View>
              <View style={styles.detailTextContent}>
                <Text
                  style={[styles.itemValue, { fontSize: 18, color: primaryColor }]}
                >
                  {formatCurrency(transaksi.nominal)}
                </Text>
              </View>
            </View>
          </View>

          {/* Bukti Pengantaran - tampil jika pengantaran selesai dan ada bukti */}
          {transaksi.status_pengantaran === 'selesai' && transaksi.bukti_pengantaran && (
            <>
              <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>BUKTI PENGANTARAN</Text>
              <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
                <View style={styles.detailItemRow}>
                  <View style={[styles.iconBackground, { backgroundColor: surfaceSubduedColor, borderColor }]}>
                    <Ionicons name="camera-outline" size={18} color={primaryColor} />
                  </View>
                  <View style={styles.detailTextContent}>
                    <Text style={[styles.itemLabel, { color: textSubduedColor }]}>Foto Bukti</Text>
                    <TouchableOpacity
                      style={[styles.buktiImageContainer, { backgroundColor: surfaceSubduedColor, borderColor }]}
                      onPress={() => setShowImageModal(true)}
                    >
                      <Image
                        source={{ uri: getImageUrl(transaksi.bukti_pengantaran) || '' }}
                        style={styles.buktiImage}
                        resizeMode="contain"
                      />
                      <View style={styles.buktiOverlay}>
                        <Ionicons name="eye" size={16} color="#FFFFFF" />
                        <Text style={styles.buktiOverlayText}>Lihat</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </>
          )}

          {/* Lokasi Pemasok - Hanya tampil jika pengantaran belum selesai */}
          {transaksi.status_pengantaran !== 'selesai' && transaksi.pemasok_latitude && transaksi.pemasok_longitude && (
            <>
              <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>LOKASI PEMASOK</Text>
              <View style={styles.locationCard}>

                <MapView
                  ref={mapRef}
                  style={styles.mapView}
                  initialRegion={{
                    latitude: parseFloat(transaksi.pemasok_latitude),
                    longitude: parseFloat(transaksi.pemasok_longitude),
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                  }}
                  scrollEnabled={false}
                  zoomEnabled={false}
                  pitchEnabled={false}
                  rotateEnabled={false}
                >
                  <Marker
                    coordinate={{
                      latitude: parseFloat(transaksi.pemasok_latitude),
                      longitude: parseFloat(transaksi.pemasok_longitude),
                    }}
                    title={transaksi.pemasok_nama}
                    description="Lokasi Pemasok"
                  >
                    <View style={styles.markerContainer}>
                      <Ionicons name="location" size={32} color="#EF4444" />
                    </View>
                  </Marker>
                </MapView>
                <TouchableOpacity
                  style={styles.locationOverlay}
                  onPress={() => {
                    const lat = transaksi.pemasok_latitude;
                    const lng = transaksi.pemasok_longitude;
                    const tokoLat = transaksi.toko_latitude;
                    const tokoLng = transaksi.toko_longitude;

                    router.push({
                      pathname: "/admin/pesanan-route",
                      params: {
                        pemasokLat: lat,
                        pemasokLng: lng,
                        tokoLat: tokoLat || lat,
                        tokoLng: tokoLng || lng,
                        namaToko: transaksi.nama_toko || 'Toko',
                        alamatToko: transaksi.alamat_toko || 'Alamat tidak tersedia',
                        pemasokId: transaksi.pemasok_id
                      }
                    });
                  }}
                  activeOpacity={0.8}
                >
                  <View style={styles.locationContent}>
                    <View style={styles.locationIconCircle}>
                      <Ionicons name="navigate" size={24} color="#FFFFFF" />
                    </View>
                    <View style={styles.locationTextContainer}>
                      <Text style={styles.locationTitle}>Lihat Lokasi Pemasok</Text>
                      <Text style={styles.locationSubtitle}>Klik untuk buka di peta</Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={28} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {/* Full Screen Image Modal */}
      <Modal
        visible={showImageModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowImageModal(false)}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={styles.modalCloseArea}
            activeOpacity={1}
            onPress={() => setShowImageModal(false)}
          >
            <View style={styles.modalHeader}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowImageModal(false)}
              >
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: getImageUrl(transaksi?.bukti_pengantaran) || '' }}
                style={styles.fullScreenImage}
                resizeMode="contain"
              />
            </View>
            
            <View style={styles.modalFooter}>
              <Text style={styles.modalTitle}>Bukti Pengantaran</Text>
            </View>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const DetailRow = ({ icon, label, value, textColor, textSubduedColor, surfaceSubduedColor, borderColor, primaryColor }) => (
  <View style={styles.detailItemRow}>
    <View style={[styles.iconBackground, { backgroundColor: surfaceSubduedColor, borderColor }]}>
      <Ionicons name={icon} size={18} color={primaryColor} />
    </View>
    <View style={styles.detailTextContent}>
      <Text style={[styles.itemLabel, { color: textSubduedColor }]}>{label}</Text>
      <Text style={[styles.itemValue, { color: textColor }]}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  contentBody: { padding: 16, paddingTop: 10 },
  sectionLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 8,
    marginLeft: 4,
    marginTop: 10,
  },
  detailCard: {
    borderRadius: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  detailItemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
  },
  iconBackground: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
    borderWidth: 1,
  },
  detailTextContent: { flex: 1 },
  itemLabel: { fontSize: 11, marginBottom: -1 },
  itemValue: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  lineDivider: { height: 1 },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemQty: {
    fontSize: 12,
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: '600',
  },
  noItems: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 16,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  locationCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
    height: 220,
    position: 'relative',
  },
  mapView: {
    width: '100%',
    height: '100%',
  },
  markerContainer: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  locationOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(30, 41, 59, 0.92)',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  locationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  locationIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#2196F3',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 4,
  },
  locationTextContainer: {
    flex: 1,
  },
  locationTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  locationSubtitle: {
    fontSize: 12,
    color: '#CBD5E1',
  },
  locationCardEmpty: {
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    padding: 32,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    alignItems: 'center',
  },
  emptyLocationContent: {
    alignItems: 'center',
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#F1F5F9',
  },
  emptyLocationTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 8,
  },
  emptyLocationSubtitle: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
  },
  buktiImageContainer: {
    marginTop: 8,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  buktiImage: {
    width: 250,
    height: 180,
    borderRadius: 8,
  },
  buktiOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  buktiOverlayText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseArea: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalHeader: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  fullScreenImage: {
    width: '100%',
    height: '100%',
    maxWidth: Dimensions.get('window').width - 40,
    maxHeight: Dimensions.get('window').height - 200,
  },
  modalFooter: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
});
