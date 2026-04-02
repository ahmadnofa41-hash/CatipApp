import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { useAlert } from "../../contexts/AlertContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useThemeColor } from "../../hooks/use-theme-color";
import { apiService } from "../../services/api";
import { Text } from "../../components/Text";
import AdminHeader from "../../components/AdminHeader";
import { SkeletonDetailPage } from '../../components/SkeletonLoader';

export default function RequestBarangDetailScreen() {
  const { id } = useLocalSearchParams();
  const { token } = useAuth();
  const { showAlert } = useAlert();
  const { isDark } = useTheme();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const iconBg = useThemeColor({ light: '#F8FAFC', dark: '#334155' }, 'surfaceSubdued');
  const dividerColor = useThemeColor({ light: '#F8FAFC', dark: '#334155' }, 'border');

  useEffect(() => {
    if (id && token) loadRequestDetail();
  }, [id, token]);

  // Reload data saat halaman kembali fokus
  useFocusEffect(
    React.useCallback(() => {
      if (id && token) {
        loadRequestDetail();
      }
    }, [id, token])
  );

  const loadRequestDetail = async () => {
    try {
      setLoading(true);
      const data = await apiService.getRequestBarangById(
        token,
        Number(id),
      );
      setRequest(data);
    } catch (error) {
      showAlert({
        title: "Error",
        message: "Gagal memuat detail permintaan",
        type: "error",
      });
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
  };

  const handleProsesRequest = () => {
    showAlert({
      title: 'Konfirmasi Proses Permintaan',
      message: 'Apakah Anda yakin ingin memproses permintaan ini?',
      type: 'warning',
      buttons: [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Proses', 
          onPress: () => {
            router.push({
              pathname: '/pemasok/add-transaksi',
              params: { requestId: id }
            });
          }
        }
      ]
    });
  };

  const canProcess = request && request.status === 'pending';

  const getStatusStyle = (status) => {
    if (!status) return { bg: "#FFF7ED", text: "#C2410C", label: "MENUNGGU" };
    switch (status) {
      case "pending":
        return { bg: "#FFF7ED", text: "#C2410C", label: "MENUNGGU" };
      case "disetujui":
        return { bg: "#ECFDF5", text: "#059669", label: "DISETUJUI" };
      case "ditolak":
        return { bg: "#FEF2F2", text: "#DC2626", label: "DITOLAK" };
      case "selesai":
        return { bg: "#EFF6FF", text: "#1D4ED8", label: "SELESAI" };
      default:
        return { bg: "#F8F9FA", text: "#64748B", label: status.toUpperCase() };
    }
  };

  if (loading || !request) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <AdminHeader
          title="Detail Permintaan"
          showBackButton={true}
          onBackPress={() => router.back()}
          borderBottom={true}
        />
        <SkeletonDetailPage />
      </View>
    );
  }

  const statusStyle = getStatusStyle(request.status);

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader
        title="Detail Permintaan"
        showBackButton={true}
        onBackPress={() => router.back()}
        borderBottom={true}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: canProcess ? 100 : 40 }}
      >
        <View style={styles.contentBody}>
          <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>INFORMASI PERMINTAAN</Text>
          <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
            <DetailItem
              icon="storefront-outline"
              label="Nama Toko"
              value={request.nama_toko || "-"}
              textColor={textColor}
              textSubduedColor={textSubduedColor}
              iconBg={iconBg}
              primaryColor={primaryColor}
              borderColor={borderColor}
            />
            <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />
            <DetailItem
              icon="person-outline"
              label="Nama Pelanggan"
              value={request.pelanggan_nama || "-"}
              textColor={textColor}
              textSubduedColor={textSubduedColor}
              iconBg={iconBg}
              primaryColor={primaryColor}
              borderColor={borderColor}
            />
            <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />
            <DetailItem
              icon="time-outline"
              label="Tanggal Permintaan"
              value={new Date(request.created_at).toLocaleDateString("id-ID", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
              textColor={textColor}
              textSubduedColor={textSubduedColor}
              iconBg={iconBg}
              primaryColor={primaryColor}
              borderColor={borderColor}
            />
            {request.tanggal_pengiriman_diinginkan && (
              <>
                <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />
                <DetailItem
                  icon="calendar-outline"
                  label="Tanggal Permintaan Pengiriman"
                  value={new Date(request.tanggal_pengiriman_diinginkan).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                  textColor={textColor}
                  textSubduedColor={textSubduedColor}
                  iconBg={iconBg}
                  primaryColor={primaryColor}
                  borderColor={borderColor}
                />
              </>
            )}
          </View>

          <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>DETAIL ITEM</Text>
          <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
            {request.items && request.items.length > 0 ? (
              request.items.map((item, index) => (
                <View key={item.id || item.id_barang || `item-${index}`}>
                  {index > 0 && <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />}
                  <View style={styles.itemRow}>
                    <View style={styles.itemInfo}>
                      <Text style={[styles.itemName, { color: textColor }]}>{item.nama_barang}</Text>
                      <Text style={[styles.itemQty, { color: textSubduedColor }]}>
                        {item.jumlah_dibutuhkan}x {formatCurrency(item.harga_estimasi || 0)}
                      </Text>
                    </View>
                    <Text style={[styles.itemTotal, { color: textColor }]}>
                      {formatCurrency((item.jumlah_dibutuhkan || 0) * (item.harga_estimasi || 0))}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <Text style={[styles.noItems, { color: textSubduedColor }]}>Tidak ada item</Text>
            )}
          </View>

          {request.deskripsi && (
            <>
              <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>KETERANGAN / SPESIFIKASI</Text>
              <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
                <DetailItem
                  icon="document-text-outline"
                  label="Deskripsi"
                  value={request.deskripsi}
                  textColor={textColor}
                  textSubduedColor={textSubduedColor}
                  iconBg={iconBg}
                  primaryColor={primaryColor}
                  borderColor={borderColor}
                />
              </View>
            </>
          )}

          <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>ESTIMASI BIAYA</Text>
          <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
            <View style={styles.detailItemRow}>
              <View
                style={[styles.iconBackground, { backgroundColor: isDark ? '#1E3A8A' : '#EEF2FF', borderColor: isDark ? '#1E40AF' : '#E0E7FF' }]}
              >
                <Ionicons name="calculator-outline" size={18} color={primaryColor} />
              </View>
              <View style={styles.detailTextContent}>
                <Text style={[styles.itemLabel, { color: textSubduedColor }]}>TOTAL</Text>
                <Text
                  style={[styles.itemValue, { fontSize: 18, color: primaryColor }]}
                >
                  {formatCurrency(
                    request.items?.reduce((sum, item) => 
                      sum + ((item.harga_estimasi || 0) * item.jumlah_dibutuhkan), 0
                    ) || 0
                  )}
                </Text>
              </View>
            </View>
          </View>

          {request.catatan_admin && (
            <>
              <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>TANGGAPAN & CATATAN ADMIN</Text>
              <View style={[styles.adminMemoCard, { backgroundColor: surfaceColor, borderColor }]}>
                <View style={[styles.memoHeader, { backgroundColor: surfaceSubduedColor, borderBottomColor: borderColor }]}>
                  <View style={styles.adminInfo}>
                    <View style={[styles.adminAvatar, { backgroundColor: isDark ? '#1E3A8A' : '#EEF2FF' }]}>
                      <Ionicons
                        name="shield-checkmark"
                        size={16}
                        color={primaryColor}
                      />
                    </View>
                    <Text style={[styles.adminTitle, { color: textColor }]}>Catatan</Text>
                  </View>
                  <Text style={[styles.memoDate, { color: textSubduedColor }]}>
                    {new Date(request.updated_at).toLocaleDateString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>

                <View style={[styles.memoBody, { backgroundColor: surfaceColor }]}>
                  <Ionicons
                    name="quote"
                    size={20}
                    color={borderColor}
                    style={styles.quoteIcon}
                  />
                  <Text style={[styles.memoText, { color: textColor }]}>{request.catatan_admin}</Text>
                </View>

                <View style={[styles.memoFooter, { backgroundColor: surfaceColor }]}></View>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {canProcess && (
        <View style={[styles.buttonContainer, { backgroundColor: surfaceColor }]}>
          <TouchableOpacity
            style={[styles.processButton, { backgroundColor: primaryColor }]}
            onPress={handleProsesRequest}
            disabled={isProcessing}
          >
            <Ionicons name="checkmark-circle" size={20} color="#FFF" />
            <Text style={styles.processButtonText}>
              {isProcessing ? 'Memproses...' : 'Proses Permintaan'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const DetailItem = ({ icon, label, value, textColor, textSubduedColor, iconBg, primaryColor, borderColor }) => (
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
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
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
  adminMemoCard: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  memoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  adminInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  adminAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  adminTitle: {
    fontSize: 12,
    fontWeight: "700",
  },
  memoDate: {
    fontSize: 10,
  },
  memoBody: {
    padding: 18,
    position: "relative",
  },
  quoteIcon: {
    position: "absolute",
    top: 10,
    right: 15,
  },
  memoText: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: "left",
    zIndex: 1,
  },
  memoFooter: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  statusIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#6366F1",
    marginRight: 8,
  },
  footerNote: {
    fontSize: 10,
    color: "#94A3B8",
    fontStyle: "italic",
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
    padding: 20,
  },
  processButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  processButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
