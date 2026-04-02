import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { useAlert } from "../../contexts/AlertContext";
import { apiService } from "../../services/api";
import { Text } from "../../components/Text";
import AdminHeader from "../../components/AdminHeader";
import { SkeletonDetailPage } from '../../components/SkeletonLoader';
import { useThemeColor } from '../../hooks/use-theme-color';

export default function RequestBarangDetailScreen() {
  const { requestId } = useLocalSearchParams();
  const { token } = useAuth();
  const { showAlert } = useAlert();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');

  useEffect(() => {
    if (requestId && token) loadRequestDetail();
  }, [requestId, token]);

  const loadRequestDetail = async () => {
    try {
      setLoading(true);
      const data = await apiService.getRequestBarangById(
        token,
        Number(requestId),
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
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={[styles.contentBody, { backgroundColor }]}>
          <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>INFORMASI PERMINTAAN</Text>
          <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
            <DetailItem
              icon="storefront-outline"
              label="Nama Toko"
              value={request.nama_toko || "-"}
            />
            <View style={styles.lineDivider} />
            <DetailItem
              icon="person-outline"
              label="Nama Pelanggan"
              value={request.pelanggan_nama || "-"}
            />
            <View style={styles.lineDivider} />
            {request.tanggal_request && (
              <>
                <View style={styles.lineDivider} />
                <DetailItem
                  icon="calendar-outline"
                  label="Tanggal Permintaan"
                  value={new Date(request.tanggal_request).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                />
              </>
            )}
            {request.tanggal_pengiriman_diinginkan && (
              <>
                <View style={styles.lineDivider} />
                <DetailItem
                  icon="calendar-outline"
                  label="Tanggal Permintaan Pengiriman"
                  value={new Date(request.tanggal_pengiriman_diinginkan).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                />
              </>
            )}
          </View>

          <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>DETAIL ITEM</Text>
          <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
            {request.items && request.items.length > 0 ? (
              request.items.map((item, index) => (
                <View key={`item-${item.id_request_barang_item || index}`}>
                  {index > 0 && <View style={[styles.lineDivider, { backgroundColor: borderColor }]} />}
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
                />
              </View>
            </>
          )}

          <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>ESTIMASI BIAYA</Text>
          <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
            <View style={styles.detailItemRow}>
              <View
                style={[styles.iconBackground, { backgroundColor: surfaceSubduedColor, borderColor }]}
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

          {/* Section 4: Catatan Admin - Desain Ulang Profesional */}
          {request.catatan_admin && (
            <>
              <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>TANGGAPAN & CATATAN ADMIN</Text>
              <View style={[styles.adminMemoCard, { backgroundColor: surfaceColor, borderColor }]}>
                {/* Header Memo: Memberikan identitas siapa yang berbicara */}
                <View style={[styles.memoHeader, { backgroundColor: surfaceSubduedColor, borderBottomColor: borderColor }]}>
                  <View style={styles.adminInfo}>
                    <View style={[styles.adminAvatar, { backgroundColor: surfaceSubduedColor }]}>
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

                {/* Body Memo: Area khusus teks panjang dengan line-height yang nyaman */}
                <View style={[styles.memoBody, { backgroundColor: surfaceColor }]}>
                  <Ionicons
                    name="quote"
                    size={20}
                    color={borderColor}
                    style={styles.quoteIcon}
                  />
                  <Text style={[styles.memoText, { color: textColor }]}>{request.catatan_admin}</Text>
                </View>

                {/* Footer Aksesori: Memberikan kesan dokumen resmi */}
                <View style={[styles.memoFooter, { backgroundColor: surfaceSubduedColor }]}></View>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const DetailItem = ({ icon, label, value }) => {
  const iconBgColor = useThemeColor({}, 'surfaceSubdued');
  const iconColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const labelColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const valueColor = useThemeColor({ light: '#1E293B', dark: '#F1F5F9' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  
  return (
    <View style={styles.detailItemRow}>
      <View style={[styles.iconBackground, { backgroundColor: iconBgColor, borderColor }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={styles.detailTextContent}>
        <Text style={[styles.itemLabel, { color: labelColor }]}>{label}</Text>
        <Text style={[styles.itemValue, { color: valueColor }]}>{value}</Text>
      </View>
    </View>
  );
};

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
    // Shadow lebih dalam untuk membedakan dengan kartu data biasa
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
    lineHeight: 22, // Penting agar teks panjang enak dibaca (tidak rapat)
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
});
