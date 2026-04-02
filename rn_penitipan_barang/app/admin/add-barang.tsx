import React, { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Keyboard,
  Dimensions,
  ActivityIndicator,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { useAlert } from "../../contexts/AlertContext";
import { useTheme } from "../../contexts/ThemeContext";
import { apiService } from "../../services/api";
import AdminHeader from "../../components/AdminHeader";
import { Text } from "../../components/Text";
import { FormInput } from "../../components/FormInput";
import * as ImagePicker from "expo-image-picker";
import { useThemeColor } from "../../hooks/use-theme-color";

const { width: screenWidth } = Dimensions.get("window");

export default function AddBarangScreen() {
  const { token } = useAuth();
  const { showAlert } = useAlert();
  const { isDark } = useTheme();
  const [formData, setFormData] = useState({
    nama: "",
    harga: "",
    stok: "",
    kategori: "",
    deskripsi: "",
    status: "aktif",
  });
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const errorColor = '#EF4444';
  const successColor = '#10B981';

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => setKeyboardVisible(true),
    );
    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => setKeyboardVisible(false),
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      showAlert({
        title: "Permission Denied",
        message: "Izin akses galeri diperlukan",
        type: "warning",
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      showAlert({
        title: "Permission Denied",
        message: "Izin akses kamera diperlukan",
        type: "warning",
      });
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const removeImage = () => {
    setImageUri(null);
  };

  const handleInputChange = (field: string, value: string) => {
    // Format khusus untuk harga dan stok (hanya angka)
    if (field === "harga" || field === "stok") {
      value = value.replace(/[^0-9]/g, "");
    }

    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const formatCurrency = (value: string) => {
    if (!value || isNaN(Number(value))) return "";
    return parseInt(value).toLocaleString("id-ID");
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.nama.trim()) {
      newErrors.nama = "Nama barang harus diisi";
    }

    if (!formData.kategori.trim()) {
      newErrors.kategori = "Kategori harus diisi";
    }

    if (!formData.harga) {
      newErrors.harga = "Harga harus diisi";
    } else if (Number(formData.harga) <= 0) {
      newErrors.harga = "Harga harus lebih dari 0";
    }

    if (!formData.stok) {
      newErrors.stok = "Stok harus diisi";
    } else if (Number(formData.stok) < 0) {
      newErrors.stok = "Stok tidak boleh negatif";
    }

    if (!formData.deskripsi.trim()) {
      newErrors.deskripsi = "Deskripsi harus diisi";
    }

    if (!imageUri) {
      newErrors.foto = "Foto produk harus diisi";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const barangData = {
        nama: formData.nama.trim(),
        harga: Number(formData.harga),
        stok: Number(formData.stok),
        kategori: formData.kategori.trim(),
        deskripsi: formData.deskripsi.trim(),
        status: formData.status,
      };

      await apiService.createBarang(token, barangData, imageUri);

      showAlert({
        title: "Berhasil",
        message: "Data barang berhasil disimpan.",
        type: "success",
        buttons: [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ],
      });
    } catch (error) {
      showAlert({
        title: "Gagal",
        message: error.message || "Gagal menyimpan data barang",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const calculateTotal = () => {
    const harga = Number(formData.harga) || 0;
    const stok = Number(formData.stok) || 0;
    return harga * stok;
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <AdminHeader
        title="Tambah Barang"
        showBackButton={true}
        onBackPress={() => router.back()}
        borderBottom={true}
      />

      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.formSection}>
          {/* Section: Informasi Utama */}

          <View style={styles.inputWrapper}>
            <FormInput
              label="Nama Barang"
              value={formData.nama}
              onChangeText={(value) => handleInputChange('nama', value)}
              placeholder="Masukkan nama barang"
              editable={!isLoading}
              error={errors.nama}
              icon="pricetag-outline"
              required
            />
          </View>

          <View style={styles.inputWrapper}>
            <FormInput
              label="Kategori"
              value={formData.kategori}
              onChangeText={(value) => handleInputChange('kategori', value)}
              placeholder="Elektronik / Pakaian / dll"
              editable={!isLoading}
              icon="grid-outline"
              error={errors.kategori}
              required
            />
          </View>

          {/* Section: Finansial & Stok */}
          <View style={styles.rowInputs}>
            <View style={[styles.inputWrapper, { flex: 1, marginRight: 12 }]}>
              <FormInput
                label="Harga Satuan"
                value={formData.harga}
                onChangeText={(value) => handleInputChange('harga', value)}
                placeholder="0"
                keyboardType="numeric"
                editable={!isLoading}
                icon="cash-outline"
                error={errors.harga}
                required
              />
            </View>
            <View style={[styles.inputWrapper, { flex: 1 }]}>
              <FormInput
                label="Stok"
                value={formData.stok}
                onChangeText={(value) => handleInputChange('stok', value)}
                placeholder="0"
                keyboardType="numeric"
                editable={!isLoading}
                icon="cube-outline"
                error={errors.stok}
                required
              />
            </View>
          </View>

          {/* Section: Tambahan */}

          <View style={styles.inputWrapper}>
            <FormInput
              label="Deskripsi"
              value={formData.deskripsi}
              onChangeText={(value) => handleInputChange('deskripsi', value)}
              placeholder="Deskripsi singkat produk"
              editable={!isLoading}
              multiline
              numberOfLines={4}
              icon="document-text-outline"
              error={errors.deskripsi}
              required
            />
          </View>

          {/* Upload Foto Section */}
          <View style={styles.inputWrapper}>
            <Text style={[styles.inputLabel, { color: textColor }]}>
              Foto Produk <Text style={{ color: errorColor }}>*</Text>
            </Text>
            {errors.foto && <Text style={[styles.errorText, { color: errorColor }]}>{errors.foto}</Text>}

            <TouchableOpacity
              style={[
                styles.photoUploadCard,
                imageUri ? [styles.photoCardActive, { backgroundColor: surfaceColor, borderColor: primaryColor }]
                  : [styles.photoCardInactive, { backgroundColor: surfaceSubduedColor, borderColor }],
              ]}
              onPress={imageUri ? null : pickImage} // Klik area untuk pilih foto jika kosong
              activeOpacity={0.7}
            >
              {imageUri ? (
                <>
                  <Image
                    source={{ uri: imageUri }}
                    style={styles.imagePreview}
                  />
                  <View style={styles.imageOverlay}>
                    <TouchableOpacity
                      style={[styles.actionIconButton, { backgroundColor: primaryColor }]}
                      onPress={takePhoto}
                    >
                      <Ionicons name="camera" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.actionIconButton,
                        { backgroundColor: errorColor },
                      ]}
                      onPress={removeImage}
                    >
                      <Ionicons name="trash" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <View style={styles.placeholderContent}>
                  <View style={[styles.iconCircle, { backgroundColor: isDark ? '#1E293B' : '#E0F2FE' }]}>
                    <Ionicons
                      name="cloud-upload-outline"
                      size={28}
                      color={primaryColor}
                    />
                  </View>
                  <Text style={[styles.uploadTitle, { color: textColor }]}>Unggah Foto Produk</Text>
                  <Text style={[styles.uploadSubtitle, { color: textSubduedColor }]}>
                    Ketuk untuk memilih dari galeri
                  </Text>

                  <TouchableOpacity
                    style={[styles.cameraTrigger, { backgroundColor: surfaceColor, borderColor }]}
                    onPress={takePhoto}
                  >
                    <Ionicons name="camera-outline" size={18} color={textSubduedColor} />
                    <Text style={[styles.cameraTriggerText, { color: textSubduedColor }]}>
                      Ambil Foto Langsung
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Status */}
          <View style={styles.inputWrapper}>
            <Text style={[styles.inputLabel, { color: textColor }]}>Status</Text>
            <View style={styles.statusContainer}>
              <TouchableOpacity
                style={[
                  styles.statusOption,
                  { backgroundColor: surfaceSubduedColor, borderColor },
                  formData.status === 'aktif' && [styles.statusOptionSelected, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5', borderColor: successColor }],
                ]}
                onPress={() => handleInputChange('status', 'aktif')}
              >
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={formData.status === 'aktif' ? successColor : textSubduedColor}
                />
                <Text
                  style={[
                    styles.statusText,
                    { color: textSubduedColor },
                    formData.status === 'aktif' && { color: successColor },
                  ]}
                >
                  Aktif
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.statusOption,
                  { backgroundColor: surfaceSubduedColor, borderColor },
                  formData.status === 'nonaktif' && [styles.statusOptionSelected, { backgroundColor: isDark ? '#451A1A' : '#FFF5F5', borderColor: errorColor }],
                ]}
                onPress={() => handleInputChange('status', 'nonaktif')}
              >
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={formData.status === 'nonaktif' ? errorColor : textSubduedColor}
                />
                <Text
                  style={[
                    styles.statusText,
                    { color: textSubduedColor },
                    formData.status === 'nonaktif' && { color: errorColor },
                  ]}
                >
                  Nonaktif
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Footer Button */}
      <View style={[styles.footer, { backgroundColor: surfaceColor }]}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            { backgroundColor: primaryColor },
            isLoading && styles.submitButtonDisabled,
          ]}
          onPress={handleSave}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <>
              <Ionicons
                name="sync"
                size={20}
                color="#FFF"
                style={styles.loadingIcon}
              />
              <Text style={styles.submitButtonText}>Menyimpan...</Text>
            </>
          ) : (
            <>
              <Text style={styles.submitButtonText}>Simpan</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120, // Ruang ekstra untuk button di bawah
  },
  formSection: {
    padding: 20,
    marginBottom: 20,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333333",
    marginBottom: 10,
    marginTop: 30,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  inputWrapper: {
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },
  rowInputs: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  miniSummary: {
    marginTop: 12,
    marginBottom: 8,
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#F1F5F9",
    backgroundColor: "#F9FAFB",
    borderRadius: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500",
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#10B981", // Hijau Emerald (Success)
  },
  footer: {
    padding: 16,

    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -1 },
        shadowOpacity: 0.05,
        shadowRadius: 1,
      }
    })
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  loadingIcon: {
    transform: [{ rotate: "0deg" }],
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 8,
  },
  uploadButtonsContainer: {
    flexDirection: "row",
    gap: 12,
  },
  uploadButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#2196F3",
    borderRadius: 6,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  uploadButtonText: {
    color: "#2196F3",
    fontSize: 14,
    fontWeight: "600",
  },
  imagePreviewContainer: {
    position: "relative",
    width: "100%",
    height: 200,
    borderRadius: 6,
    overflow: "hidden",
  },
  imagePreview: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  removeImageButton: {
    position: "absolute",
    top: 8,
    right: 8,
    borderRadius: 12,
  },

  photoUploadCard: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    borderStyle: "dashed",
    borderWidth: 2,
    overflow: "hidden",
    marginTop: 8,
  },
  photoCardInactive: {
    justifyContent: "center",
    alignItems: "center",
  },
  photoCardActive: {
    borderStyle: "solid",
  },
  placeholderContent: {
    alignItems: "center",
    padding: 20,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  uploadTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  uploadSubtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  cameraTrigger: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    gap: 8,
  },
  cameraTriggerText: {
    fontSize: 12,
    fontWeight: "600",
  },
  imageOverlay: {
    position: "absolute",
    bottom: 12,
    right: 12,
    flexDirection: "row",
    gap: 8,
  },
  actionIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#2196F3",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  statusOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusOptionSelected: {
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusTextActive: {
  },
  statusTextInactive: {
  },
});
