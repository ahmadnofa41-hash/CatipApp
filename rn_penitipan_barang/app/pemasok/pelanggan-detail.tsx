import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Linking,
  Platform,
  useColorScheme,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { useAlert } from "../../contexts/AlertContext";
import { apiService } from "../../services/api";
import { Text } from "../../components/Text";
import AdminHeader from "../../components/AdminHeader";
import { SkeletonDetailPage } from '../../components/SkeletonLoader';
import { useThemeColor } from "../../hooks/use-theme-color";

export default function PelangganDetailScreen() {
  const { pelangganId } = useLocalSearchParams();
  const { token } = useAuth();
  const { showAlert } = useAlert();
  const [pelanggan, setPelanggan] = useState(null);
  const [loading, setLoading] = useState(true);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const iconPkgBg = useThemeColor({ light: '#F8FAFC', dark: '#1E293B' }, 'surface');
  const waBg = useThemeColor({ light: '#F0FDF4', dark: '#064E3B' }, 'surface');
  const dividerColor = useThemeColor({ light: '#F1F5F9', dark: '#334155' }, 'border');
  const statusActiveBg = useThemeColor({ light: '#DCFCE7', dark: '#064E3B' }, 'surface');
  const statusActiveText = useThemeColor({ light: '#16A34A', dark: '#34D399' }, 'text');
  const statusInactiveBg = useThemeColor({ light: '#FEE2E2', dark: '#450A0A' }, 'surface');
  const statusInactiveText = useThemeColor({ light: '#DC2626', dark: '#F87171' }, 'text');

  useEffect(() => {
    if (pelangganId && token) {
      loadPelangganDetail();
    }
  }, [pelangganId, token]);

  const loadPelangganDetail = async () => {
    try {
      setLoading(true);
      console.log('🔍 Loading pelanggan detail for ID:', pelangganId);
      const data = await apiService.getPelangganDetail(
        token,
        parseInt(pelangganId as string),
      );
      console.log('✅ Pelanggan data loaded:', data);
      setPelanggan(data);
    } catch (error) {
      console.error('❌ Error loading pelanggan detail:', error);
      showAlert({
        title: "Error",
        message: error.message || "Gagal memuat detail pelanggan",
        type: "error",
        buttons: [
          {
            text: "OK",
            onPress: () => router.back()
          }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppPress = (phoneNumber) => {
    if (!phoneNumber || phoneNumber === "-" || phoneNumber.trim() === "") {
      showAlert({
        title: "Nomor Tidak Tersedia",
        message: "Nomor telepon pelanggan belum diisi atau tidak ditemukan.",
        type: "warning",
      });
      return;
    }

    let formattedNumber = phoneNumber.replace(/\D/g, "");

    if (formattedNumber.length < 10) {
      showAlert({
        title: "Nomor Tidak Valid",
        message: "Format nomor telepon tidak valid.",
        type: "error",
      });
      return;
    }

    if (formattedNumber.startsWith("0")) {
      formattedNumber = "62" + formattedNumber.substring(1);
    } else if (!formattedNumber.startsWith("62")) {
      formattedNumber = "62" + formattedNumber;
    }

    const whatsappUrl = `whatsapp://send?phone=${formattedNumber}`;

    Linking.canOpenURL(whatsappUrl)
      .then((supported) => {
        if (supported) {
          return Linking.openURL(whatsappUrl);
        } else {
          showAlert({
            title: "WhatsApp Tidak Ditemukan",
            message:
              "WhatsApp tidak terinstall di perangkat ini. Silakan install WhatsApp terlebih dahulu.",
            type: "warning",
          });
        }
      })
      .catch((err) => {
        console.error("Error opening WhatsApp:", err);
        showAlert({
          title: "Gagal Membuka WhatsApp",
          message:
            "Terjadi kesalahan saat membuka WhatsApp. Silakan coba lagi.",
          type: "error",
        });
      });
  };

  if (loading || !pelanggan) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <AdminHeader
          title="Detail Pelanggan"
          showBackButton={true}
          onBackPress={() => router.back()}
        />
        <SkeletonDetailPage />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader
        title="Detail Pelanggan"
        showBackButton={true}
        onBackPress={() => router.back()}
        borderBottom={true}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        <View style={styles.contentBody}>
          {/* Section 1: Data Identitas & Personal */}
          <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>INFORMASI PERSONAL</Text>
          <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
            <DetailItem
              icon="person-outline"
              label="Nama Lengkap"
              value={pelanggan.nama || "-"}
              textColor={textColor} textSubduedColor={textSubduedColor} iconPkgBg={iconPkgBg} primaryColor={primaryColor} borderColor={borderColor}
            />
            <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />

            {/* Row Khusus untuk Status */}
            <View style={styles.detailItemRow}>
              <View style={[styles.iconBackground, { backgroundColor: iconPkgBg, borderColor }]}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={18}
                  color={primaryColor}
                />
              </View>
              <View style={styles.detailTextContent}>
                <Text style={[styles.itemLabel, { color: textSubduedColor }]}>Status Akun</Text>
                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor:
                        pelanggan.status === "aktif" ? statusActiveBg : statusInactiveBg,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      {
                        color:
                          pelanggan.status === "aktif" ? statusActiveText : statusInactiveText,
                      },
                    ]}
                  >
                    {pelanggan.status?.toUpperCase() || "AKTIF"}
                  </Text>
                </View>
              </View>
            </View>

            <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />
            <DetailItem
              icon="calendar-outline"
              label="Tanggal Lahir"
              value={
                pelanggan.tgl_lahir
                  ? new Date(pelanggan.tgl_lahir).toLocaleDateString("id-ID")
                  : "-"
              }
              textColor={textColor} textSubduedColor={textSubduedColor} iconPkgBg={iconPkgBg} primaryColor={primaryColor} borderColor={borderColor}
            />
            <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />
            <DetailItem
              icon="transgender-outline"
              label="Jenis Kelamin"
              value={
                pelanggan.jenis_kelamin === "laki_laki"
                  ? "Laki-laki"
                  : "Perempuan"
              }
              textColor={textColor} textSubduedColor={textSubduedColor} iconPkgBg={iconPkgBg} primaryColor={primaryColor} borderColor={borderColor}
            />
          </View>

          {/* Section 2: Informasi Kontak */}
          <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>INFORMASI KONTAK & ALAMAT</Text>
          <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
            <DetailItem
              icon="mail-outline"
              label="Email"
              value={pelanggan.email || "-"}
              textColor={textColor} textSubduedColor={textSubduedColor} iconPkgBg={iconPkgBg} primaryColor={primaryColor} borderColor={borderColor}
            />
            <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />
            <TouchableOpacity
              onPress={() => handleWhatsAppPress(pelanggan.no_telpon)}
              activeOpacity={0.7}
              disabled={!pelanggan.no_telpon || pelanggan.no_telpon === "-"}
            >
              <View style={styles.detailItemRow}>
                <View style={[styles.iconBackground, { backgroundColor: iconPkgBg, borderColor }]}>
                  <Ionicons name="call-outline" size={18} color={primaryColor} />
                </View>
                <View style={styles.detailTextContent}>
                  <Text style={[styles.itemLabel, { color: textSubduedColor }]}>Nomor Telepon</Text>
                  <Text style={[styles.itemValue, { color: textColor }]}>
                    {pelanggan.no_telpon || "-"}
                  </Text>
                </View>
                {pelanggan.no_telpon && pelanggan.no_telpon !== "-" && (
                  <View style={[styles.whatsappIconContainer, { backgroundColor: waBg }]}>
                    <Ionicons name="logo-whatsapp" size={18} color="#25D366" />
                  </View>
                )}
              </View>
            </TouchableOpacity>
            <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />
            <DetailItem
              icon="map-outline"
              label="Alamat Lengkap"
              value={pelanggan.alamat || "-"}
              textColor={textColor} textSubduedColor={textSubduedColor} iconPkgBg={iconPkgBg} primaryColor={primaryColor} borderColor={borderColor}
            />
          </View>

          {/* Section 3: Informasi Toko (jika ada) */}
          {pelanggan.nama_toko && (
            <>
              <Text style={[styles.sectionLabel, { color: textSubduedColor }]}>INFORMASI TOKO</Text>
              <View style={[styles.detailCard, { backgroundColor: surfaceColor, borderColor }]}>
                <DetailItem
                  icon="storefront-outline"
                  label="Nama Toko"
                  value={pelanggan.nama_toko || "-"}
                  textColor={textColor} textSubduedColor={textSubduedColor} iconPkgBg={iconPkgBg} primaryColor={primaryColor} borderColor={borderColor}
                />
                <View style={[styles.lineDivider, { backgroundColor: dividerColor }]} />
                <DetailItem
                  icon="business-outline"
                  label="Alamat Toko"
                  value={pelanggan.alamat_toko || "-"}
                  textColor={textColor} textSubduedColor={textSubduedColor} iconPkgBg={iconPkgBg} primaryColor={primaryColor} borderColor={borderColor}
                />
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const DetailItem = ({ icon, label, value, textColor, textSubduedColor, iconPkgBg, primaryColor, borderColor }: any) => (
  <View style={styles.detailItemRow}>
    <View style={[styles.iconBackground, { backgroundColor: iconPkgBg, borderColor }]}>
      <Ionicons name={icon} size={18} color={primaryColor} />
    </View>
    <View style={styles.detailTextContent}>
      <Text style={[styles.itemLabel, { color: textSubduedColor }]}>{label}</Text>
      <Text style={[styles.itemValue, { color: textColor }]}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentBody: {
    padding: 16,
    paddingTop: 10,
  },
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
    flexShrink: 0,
  },
  detailTextContent: {
    flex: 1,
  },
  itemLabel: {
    fontSize: 11,
    marginBottom: -1,
  },
  itemValue: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 2,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },
  lineDivider: {
    height: 1,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  whatsappIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
  },
});
