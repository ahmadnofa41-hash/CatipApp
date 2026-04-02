import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  useColorScheme,
  StyleSheet,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "../../contexts/AuthContext";
import { useAlert } from "../../contexts/AlertContext";
import { apiService, getImageUrl } from "../../services/api";
import { Text } from "../../components/Text";
import AdminHeader from "../../components/AdminHeader";
import { SkeletonDetailPage } from '../../components/SkeletonLoader';
import CustomAlert from '../../components/CustomAlert';
import { useThemeColor } from "../../hooks/use-theme-color";

export default function TransaksiDetailScreen() {
  const { transaksiId } = useLocalSearchParams();
  const { token } = useAuth();
  const { showAlert } = useAlert();
  const [transaksi, setTransaksi] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showConfirmAlert, setShowConfirmAlert] = useState(false);
  const [pendingStatus, setPendingStatus] = useState('');
  const [buktiImage, setBuktiImage] = useState<string | null>(null);
  const [showBuktiFlow, setShowBuktiFlow] = useState(false);
  const [uploading, setUploading] = useState(false);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const cardBg = useThemeColor({ light: '#FFFFFF', dark: '#1E293B' }, 'surface');
  const dividerColor = useThemeColor({ light: '#F8FAFC', dark: '#334155' }, 'border');
  const iconBg = useThemeColor({ light: '#F8FAFC', dark: '#334155' }, 'surfaceSubdued');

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

  const updateStatusPengantaran = async (newStatus) => {
    try {
      setUpdating(true);
      await apiService.updateStatusPengantaran(token, transaksiId as string, newStatus);
      await loadTransaksiDetail();
      showAlert({
        title: "Berhasil",
        message: "Status pengantaran berhasil diupdate",
        type: "success",
      });
    } catch (error) {
      showAlert({
        title: "Error",
        message: "Gagal mengupdate status pengantaran",
        type: "error",
      });
    } finally {
      setUpdating(false);
    }
  };

  const openRoute = () => {
    console.log('🗺️ Opening route with data:', {
      toko_latitude: transaksi?.toko_latitude,
      toko_longitude: transaksi?.toko_longitude,
      pemasok_latitude: transaksi?.pemasok_latitude,
      pemasok_longitude: transaksi?.pemasok_longitude,
      nama_toko: transaksi?.nama_toko,
      alamat_toko: transaksi?.alamat_toko
    });

    if (!transaksi?.toko_latitude || !transaksi?.toko_longitude) {
      showAlert({
        title: "Lokasi Tidak Tersedia",
        message: "Lokasi toko belum diatur. Silakan hubungi pelanggan untuk mengatur lokasi toko terlebih dahulu.",
        type: "error",
      });
      return;
    }

    router.push({
      pathname: '/pemasok/pesanan-route',
      params: {
        pemasokLat: transaksi.pemasok_latitude || '-6.917',
        pemasokLng: transaksi.pemasok_longitude || '107.617',
        tokoLat: transaksi.toko_latitude,
        tokoLng: transaksi.toko_longitude,
        namaToko: transaksi.nama_toko || 'Toko',
        alamatToko: transaksi.alamat_toko || 'Alamat tidak tersedia',
        pemasokId: transaksi.pemasok_id || ''
      }
    });
  };

  const handleStatusUpdate = (newStatus) => {
    if (newStatus === 'selesai') {
      // Untuk selesai, langsung buka kamera
      pickImageFromCamera();
    } else {
      setPendingStatus(newStatus);
      setShowConfirmAlert(true);
    }
  };

  const handleConfirmUpdate = async () => {
    setShowConfirmAlert(false);
    await updateStatusPengantaran(pendingStatus);
    setPendingStatus('');
  };

  // ====== BUKTI PENGANTARAN FLOW ======

  const pickImageFromCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      showAlert({
        title: 'Izin Diperlukan',
        message: 'Izin kamera diperlukan untuk mengambil foto bukti pengantaran',
        type: 'warning',
      });
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
      aspect: [4, 3],
    });

    if (!result.canceled && result.assets[0]) {
      // Langsung upload setelah foto diambil
      await handleSubmitBukti(result.assets[0].uri);
    }
  };

  const handleSubmitBukti = async (imageUri) => {
    try {
      setUploading(true);

      // Upload bukti
      await apiService.uploadBuktiTransaksi(token, Number(transaksiId), imageUri);

      // Update status pengantaran ke selesai
      await apiService.updateStatusPengantaran(token, transaksiId as string, 'selesai');

      await loadTransaksiDetail();

      showAlert({
        title: 'Berhasil',
        message: 'Bukti pengantaran berhasil diupload dan pengantaran ditandai selesai',
        type: 'success',
      });
    } catch (error) {
      console.error('Upload bukti error:', error);
      showAlert({
        title: 'Error',
        message: 'Gagal mengupload bukti pengantaran. Silakan coba lagi.',
        type: 'error',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSelesaikanTransaksi = () => {
    showAlert({
      title: 'Konfirmasi Pembayaran',
      message: `Apakah pembayaran dari ${transaksi?.nama_toko || 'pelanggan'} sudah diterima?`,
      type: 'warning',
      buttons: [
        { text: 'Belum', style: 'cancel' },
        { text: 'Sudah Dibayar', onPress: updateStatusTransaksi }
      ]
    });
  };

  const handleEditDraft = () => {
    router.push(`/pemasok/add-transaksi?transaksiId=${transaksiId}`);
  };

  const handleSubmitDraft = () => {
    showAlert({
      title: 'Proses Transaksi',
      message: 'Apakah Anda yakin ingin menambahkan transaksi ini? Status akan berubah menjadi "Belum Diantar".',
      type: 'warning',
      buttons: [
        { text: 'Batal', style: 'cancel' },
        { text: 'Proses', onPress: confirmSubmitDraft }
      ]
    });
  };

  const confirmSubmitDraft = async () => {
    try {
      setUpdating(true);
      await apiService.updateStatusTransaksi(token, Number(transaksiId), 'unpaid');
      await loadTransaksiDetail();
      showAlert({
        title: 'Berhasil',
        message: 'Transaksi berhasil ditambahkan',
        type: 'success',
      });
    } catch (error) {
      showAlert({
        title: 'Error',
        message: error.message || 'Gagal menambahkan transaksi',
        type: 'error',
      });
    } finally {
      setUpdating(false);
    }
  };

  const updateStatusTransaksi = async () => {
    try {
      setUpdating(true);
      await apiService.updateStatusTransaksi(token, transaksiId as string, 'paid');
      await loadTransaksiDetail();
      showAlert({
        title: 'Berhasil',
        message: 'Transaksi berhasil diselesaikan',
        type: 'success',
      });
    } catch (error) {
      showAlert({
        title: 'Error',
        message: 'Gagal menyelesaikan transaksi',
        type: 'error',
      });
    } finally {
      setUpdating(false);
    }
  };

  const getAlertMessage = () => {
    if (pendingStatus === 'dalam_perjalanan') {
      return `Apakah Anda yakin akan memulai pengantaran ke ${transaksi?.nama_toko || 'toko'}? Pastikan semua barang sudah siap.`;
    }
    return `Apakah Anda yakin barang sudah sampai dan diterima oleh ${transaksi?.nama_toko || 'pelanggan'}?`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'belum_diantar': return '#FF9800';
      case 'dalam_perjalanan': return '#2196F3';
      case 'selesai': return '#4CAF50';
      default: return '#757575';
    }
  };

  const getStatusText = (item) => {
    if (item.status_pengantaran === 'belum_diantar') return 'BELUM DIANTAR';
    if (item.status_pengantaran === 'dalam_perjalanan') return 'DALAM PERJALANAN';
    if (item.status_pengantaran === 'selesai') return 'Selesai';
    return 'UNKNOWN';
  };

  const formatCurrency = (amount) => {
    const num = Number(amount) || 0;
    const formatted = num.toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `Rp${formatted}`;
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
        contentContainerStyle={{ paddingBottom: transaksi.status === 'draft' ? 100 : 40 }}
      >
        <View style={styles.contentBody}>
          <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>INFORMASI TRANSAKSI</Text>
          <View style={[styles.detailCard, { backgroundColor: cardBg, borderColor }]}>
            <DetailRow
              icon="business-outline"
              label="Toko"
              value={transaksi.nama_toko || "-"}
              textColor={textColor}
              textSubduedColor={textSubduedColor}
              iconBg={iconBg}
              primaryColor={primaryColor}
              borderColor={borderColor}
            />
            <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />
            <DetailRow
              icon="calendar-outline"
              label="Tanggal Transaksi"
              value={new Date(transaksi.tgl_transaksi).toLocaleDateString(
                "id-ID",
                { day: "2-digit", month: "long", year: "numeric" },
              )}
              textColor={textColor}
              textSubduedColor={textSubduedColor}
              iconBg={iconBg}
              primaryColor={primaryColor}
              borderColor={borderColor}
            />
            <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />
            <DetailRow
              icon="person-outline"
              label="Pelanggan"
              value={transaksi.pelanggan_nama || "-"}
              textColor={textColor}
              textSubduedColor={textSubduedColor}
              iconBg={iconBg}
              primaryColor={primaryColor}
              borderColor={borderColor}
            />
            {transaksi.status_pengantaran === 'selesai' && (
              <>
                <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />
                <View style={styles.detailItemRow}>
                  <View style={[styles.iconBackground, { backgroundColor: iconBg, borderColor }]}>
                    <Ionicons name="car-outline" size={18} color={primaryColor} />
                  </View>
                  <View style={styles.detailTextContent}>
                    <Text style={[styles.itemLabel, { color: textSubduedColor }]}>Status Pengantaran</Text>
                    <View style={[styles.statusBadge, { backgroundColor: '#4CAF5015', alignSelf: 'flex-start', marginTop: 4 }]}>
                      <View style={[styles.statusDot, { backgroundColor: '#4CAF50' }]} />
                      <Text style={[styles.statusText, { color: '#4CAF50' }]}>
                        Selesai
                      </Text>
                    </View>
                  </View>
                </View>
              </>
            )}
            {transaksi.status_pengantaran === 'selesai' && transaksi.status === 'paid' && (
              <>
                <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />
                <View style={styles.detailItemRow}>
                  <View style={[styles.iconBackground, { backgroundColor: iconBg, borderColor }]}>
                    <Ionicons name="cash-outline" size={18} color={primaryColor} />
                  </View>
                  <View style={styles.detailTextContent}>
                    <Text style={[styles.itemLabel, { color: textSubduedColor }]}>Status Transaksi</Text>
                    <View style={[styles.statusBadge, { backgroundColor: '#4CAF5015', alignSelf: 'flex-start', marginTop: 4 }]}>
                      <View style={[styles.statusDot, { backgroundColor: '#4CAF50' }]} />
                      <Text style={[styles.statusText, { color: '#4CAF50' }]}>
                        Selesai
                      </Text>
                    </View>
                  </View>
                </View>
              </>
            )}
          </View>

          <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>DETAIL ITEM</Text>
          <View style={[styles.detailCard, { backgroundColor: cardBg, borderColor }]}>
            {transaksi.items && transaksi.items.length > 0 ? (
              transaksi.items.map((item, index) => (
                <View key={item.id || item.barang_id || `item-${index}`}>
                  {index > 0 && <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />}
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
          <View style={[styles.detailCard, { backgroundColor: cardBg, borderColor, marginBottom: transaksi.status === 'draft' ? 100 : 16 }]}>
            <View style={styles.detailItemRow}>
              <View
                style={[styles.iconBackground, { backgroundColor: isDark ? '#1E3A8A' : '#EEF2FF', borderColor: isDark ? '#1E40AF' : '#E0E7FF' }]}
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



          {/* Draft Actions */}
          {transaksi.status === 'draft' && (
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={handleEditDraft}
                disabled={updating}
              >
                <Ionicons name="create" size={20} color="#FFF" />
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmitDraft}
                disabled={updating}
              >
                <Ionicons name="add-circle" size={20} color="#FFF" />
                <Text style={styles.submitButtonText}>Proses</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Status Pengantaran - Hanya tampil jika bukan draft dan belum selesai */}
          {transaksi.status !== 'draft' && transaksi.status_pengantaran !== 'selesai' && (
            <>
              <Text style={styles.sectionLabel}>STATUS PENGANTARAN</Text>
              <View style={[styles.statusCard, { backgroundColor: cardBg, borderColor }]}>
                <View style={styles.statusHeader}>
                  <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(transaksi.status_pengantaran || transaksi.status)}15`, alignSelf: 'flex-start' }]}>
                    <View style={[styles.statusDot, { backgroundColor: getStatusColor(transaksi.status_pengantaran || transaksi.status) }]} />
                    <Text style={[styles.statusText, { color: getStatusColor(transaksi.status_pengantaran || transaksi.status) }]}>
                      {getStatusText(transaksi)}
                    </Text>
                  </View>
                </View>

                {/* Action Buttons */}
                {transaksi.status_pengantaran === 'belum_diantar' && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#2196F3' }]}
                    onPress={() => handleStatusUpdate('dalam_perjalanan')}
                    disabled={updating}
                  >
                    <Ionicons name="car" size={16} color="white" />
                    <Text style={styles.actionButtonText}>Mulai Pengantaran</Text>
                  </TouchableOpacity>
                )}

                {transaksi.status_pengantaran === 'dalam_perjalanan' && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#4CAF50' }]}
                    onPress={() => handleStatusUpdate('selesai')}
                    disabled={updating || uploading}
                  >
                    {uploading ? (
                      <ActivityIndicator size={16} color="white" />
                    ) : (
                      <Ionicons name="camera" size={16} color="white" />
                    )}
                    <Text style={styles.actionButtonText}>
                      {uploading ? 'Mengupload...' : 'Ambil Foto Bukti'}
                    </Text>
                  </TouchableOpacity>
                )}

                {/* Route Button */}
                {transaksi.status_pengantaran === 'dalam_perjalanan' && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#FF9800' }]}
                    onPress={openRoute}
                  >
                    <Ionicons name="map" size={16} color="white" />
                    <Text style={styles.actionButtonText}>Lihat Rute</Text>
                  </TouchableOpacity>
                )}
              </View>
            </>
          )}



          {/* Status Transaksi - Hanya muncul jika pengantaran selesai dan belum paid */}
          {transaksi.status_pengantaran === 'selesai' && transaksi.status === 'unpaid' && (
            <>
              <Text style={styles.sectionLabel}>AKSI</Text>
              <View style={[styles.statusCard, { backgroundColor: cardBg, borderColor }]}>
                <View style={styles.statusHeader}>
                  <View style={[styles.statusBadge, { backgroundColor: '#4CAF5015', alignSelf: 'flex-start' }]}>
                    <View style={[styles.statusDot, { backgroundColor: '#4CAF50' }]} />
                    <Text style={[styles.statusText, { color: '#4CAF50' }]}>
                      Pengantaran Selesai
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: '#2196F3' }]}
                  onPress={() => handleSelesaikanTransaksi()}
                  disabled={updating}
                >
                  <Ionicons name="cash" size={16} color="white" />
                  <Text style={styles.actionButtonText}>Selesaikan Transaksi</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      <CustomAlert
        visible={showConfirmAlert}
        title={pendingStatus === 'dalam_perjalanan' ? 'Konfirmasi Pengantaran' : 'Konfirmasi Selesai'}
        message={getAlertMessage()}
        type="warning"
        buttons={[
          {
            text: 'Batal',
            style: 'cancel',
            onPress: () => {
              setShowConfirmAlert(false);
              setPendingStatus('');
            }
          },
          {
            text: 'Ya, Lanjutkan',
            onPress: handleConfirmUpdate
          }
        ]}
        onClose={() => {
          setShowConfirmAlert(false);
          setPendingStatus('');
        }}
      />
    </View>
  );
}

const DetailRow = ({ icon, label, value, textColor, textSubduedColor, iconBg, primaryColor, borderColor }) => (
  <View style={styles.detailItemRow}>
    <View style={[styles.iconBackground, { backgroundColor: iconBg, borderColor }]}>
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
  statusCard: {
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  statusHeader: {
    alignItems: 'flex-start',
    marginBottom: 16,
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
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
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

  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    backgroundColor: '#fff'
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2196F3',
    paddingVertical: 16,
    borderRadius: 12,
  },
  editButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#F44336',
    paddingVertical: 16,
    borderRadius: 12,
  },
  deleteButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});