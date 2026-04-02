import React, { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useAlert } from '../../contexts/AlertContext';
import { apiService } from '../../services/api';
import AdminHeader from '../../components/AdminHeader';
import { Text } from '../../components/Text';
import { FormInput } from '../../components/FormInput';
import MapPicker from '../../components/MapPicker';
import DatePicker from '../../components/DatePicker';
import { SkeletonForm } from '../../components/SkeletonLoader';
import { useThemeColor } from '../../hooks/use-theme-color';
import { validatePhoneNumber } from '../../utils/phoneFormatter';

export default function EditPelangganScreen() {
  const { pelangganId } = useLocalSearchParams();
  const { token, user } = useAuth();
  const { showAlert } = useAlert();
  const [formData, setFormData] = useState({
    no_telpon: '',
    email: '',
    password: '',
    nama: '',
    jenis_kelamin: '',
    alamat: '',
    tgl_lahir: '',
    nama_toko: '',
    alamat_toko: '',
    latitude: '',
    longitude: '',
    latitude_toko: '',
    longitude_toko: '',
    status: 'aktif',
    pemasok_id: '',
  });
  const [loading, setLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [showMapPickerToko, setShowMapPickerToko] = useState(false);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const inputBg = useThemeColor({ light: '#FFFFFF', dark: '#1E293B' }, 'surface');
  const cardBg = useThemeColor({ light: '#FFFFFF', dark: '#1E293B' }, 'surface');
  const optionBg = useThemeColor({ light: '#FAFAFA', dark: '#1E293B' }, 'background');

  useEffect(() => {
    loadPelangganData();
  }, []);

  const loadPelangganData = async () => {
    try {
      setIsLoadingData(true);
      const data = await apiService.getPelangganDetail(token, parseInt(pelangganId as string));

      let formattedDate = '';
      if (data.tgl_lahir) {
        const date = new Date(data.tgl_lahir);
        if (!isNaN(date.getTime())) {
          formattedDate = date.toISOString().split('T')[0];
        }
      }

      setFormData({
        no_telpon: data.no_telpon || '',
        email: data.email || '',
        password: '',
        nama: data.nama || '',
        jenis_kelamin: data.jenis_kelamin || '',
        alamat: data.alamat || '',
        tgl_lahir: formattedDate,
        nama_toko: data.nama_toko || '',
        alamat_toko: data.alamat_toko || '',
        latitude: data.latitude || '',
        longitude: data.longitude || '',
        latitude_toko: data.latitude_toko || '',
        longitude_toko: data.longitude_toko || '',
        status: data.status || 'aktif',
        pemasok_id: data.pemasok_id?.toString() || '',
      });
    } catch (error) {
      showAlert({ title: 'Error', message: 'Gagal memuat data pelanggan', type: 'error' });
      router.back();
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.nama.trim()) newErrors.nama = 'Nama harus diisi';
    if (!formData.jenis_kelamin) newErrors.jenis_kelamin = 'Jenis kelamin harus dipilih';
    if (!formData.no_telpon.trim()) newErrors.no_telpon = 'Nomor telepon harus diisi';
    if (!formData.email.trim()) newErrors.email = 'Email harus diisi';
    if (!formData.alamat.trim()) newErrors.alamat = 'Alamat harus diisi';
    if (!formData.nama_toko.trim()) newErrors.nama_toko = 'Nama toko harus diisi';
    if (!formData.alamat_toko.trim()) newErrors.alamat_toko = 'Alamat toko harus diisi';

    if (formData.no_telpon.trim() && !validatePhoneNumber(formData.no_telpon)) {
      newErrors.no_telpon = 'Nomor telepon tidak valid (gunakan 08XXX atau +62XXX)';
    }

    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Format email tidak valid';
    }

    if (formData.password.trim() && formData.password.length < 6) {
      newErrors.password = 'Minimal 6 karakter kombinasi huruf dan angka';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const submitData = {
        ...formData,
        no_telpon: formData.no_telpon.trim()
      };
      await apiService.updatePelanggan(token!, parseInt(pelangganId as string), submitData);

      showAlert({
        title: 'Berhasil',
        message: 'Data pelanggan berhasil diupdate',
        type: 'success',
        buttons: [{ text: 'OK', onPress: () => router.back() }]
      });

    } catch (error) {
      showAlert({ title: 'Error', message: error.message || 'Gagal mengupdate data pelanggan', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (isLoadingData) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <AdminHeader
          title="Edit Pelanggan"
          showBackButton={true}
          onBackPress={() => router.back()}
          borderBottom={true}
        />
        <SkeletonForm />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader
        title="Edit Pelanggan"
        showBackButton={true}
        onBackPress={() => router.back()}
      />

      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.formContainer}>
          <View style={[styles.card, { backgroundColor: backgroundColor }]}>

            {/* Nama */}
            <View style={styles.inputGroup}>
              <FormInput
                label="Nama Lengkap"
                required
                value={formData.nama}
                onChangeText={(value) => handleInputChange('nama', value)}
                placeholder="Sri Ningsih"
                editable={!loading}
                error={errors.nama}
                icon="person-outline"
              />
            </View>

            {/* Jenis Kelamin */}
            <View style={styles.inputGroup}>
              <Text style={[styles.fieldLabel, { color: textColor }]}>Jenis Kelamin *</Text>
              <View style={styles.genderContainer}>
                <TouchableOpacity
                  style={[
                    styles.genderOption,
                    { backgroundColor: optionBg, borderColor },
                    formData.jenis_kelamin === 'laki_laki' && { backgroundColor: isDark ? '#3B82F620' : '#2196F320', borderColor: primaryColor }
                  ]}
                  onPress={() => handleInputChange('jenis_kelamin', 'laki_laki')}
                  disabled={loading}
                >
                  <Ionicons
                    name="male"
                    size={22}
                    color={formData.jenis_kelamin === 'laki_laki' ? primaryColor : textSubduedColor}
                  />
                  <Text style={[
                    styles.genderText,
                    { color: textSubduedColor },
                    formData.jenis_kelamin === 'laki_laki' && { color: primaryColor, fontWeight: '600' }
                  ]}>
                    Laki-laki
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.genderOption,
                    { backgroundColor: optionBg, borderColor },
                    formData.jenis_kelamin === 'perempuan' && { backgroundColor: isDark ? '#3B82F620' : '#2196F320', borderColor: primaryColor }
                  ]}
                  onPress={() => handleInputChange('jenis_kelamin', 'perempuan')}
                  disabled={loading}
                >
                  <Ionicons
                    name="female"
                    size={22}
                    color={formData.jenis_kelamin === 'perempuan' ? primaryColor : textSubduedColor}
                  />
                  <Text style={[
                    styles.genderText,
                    { color: textSubduedColor },
                    formData.jenis_kelamin === 'perempuan' && { color: primaryColor, fontWeight: '600' }
                  ]}>
                    Perempuan
                  </Text>
                </TouchableOpacity>
              </View>
              {errors.jenis_kelamin && (
                <Text style={styles.errorText}>{errors.jenis_kelamin}</Text>
              )}
            </View>

            {/* Telepon */}
            <View style={styles.inputGroup}>
              <FormInput
                label="Nomor Telepon"
                required
                value={formData.no_telpon}
                onChangeText={(value) => handleInputChange('no_telpon', value)}
                placeholder="08123456789"
                keyboardType="phone-pad"
                editable={!loading}
                error={errors.no_telpon}
                icon="call-outline"
              />
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <FormInput
                label="Email"
                required
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
                placeholder="sri@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
                error={errors.email}
                icon="mail-outline"
              />
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <FormInput
                label="Password"
                value={formData.password}
                onChangeText={(value) => handleInputChange('password', value)}
                placeholder="Kosongkan jika tidak ingin mengubah password"
                isPassword={true}
                editable={!loading}
                error={errors.password}
                icon="lock-closed-outline"
              />
            </View>

            {/* Alamat */}
            <View style={styles.inputGroup}>
              <Text style={[styles.fieldLabel, { color: textColor }]}>Alamat *</Text>
              <TouchableOpacity
                style={[styles.mapPickerButton, { backgroundColor: inputBg, borderColor }]}
                onPress={() => setShowMapPicker(true)}
                disabled={loading}
              >
                <Ionicons name="map" size={20} color={primaryColor} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.mapPickerLabel, { color: primaryColor }]}>Klik untuk memilih lokasi alamat</Text>
                  <Text style={[styles.mapPickerValue, { color: textColor }]} numberOfLines={2}>
                    {formData.alamat || 'Klik untuk memilih lokasi alamat'}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={textSubduedColor} />
              </TouchableOpacity>
              {errors.alamat && (
                <Text style={styles.errorText}>{errors.alamat}</Text>
              )}
            </View>

            {/* Tanggal Lahir */}
            <View style={styles.inputGroup}>
              <Text style={[styles.fieldLabel, { color: textColor }]}>Tanggal Lahir</Text>
              <View style={[styles.datePickerWrapper, { backgroundColor: inputBg, borderColor }]}>
                <Ionicons name="calendar-outline" size={20} color={textSubduedColor} style={styles.dateIcon} />
                <DatePicker
                  value={formData.tgl_lahir}
                  onDateChange={(value) => handleInputChange('tgl_lahir', value)}
                  placeholder="01 Januari 2026"
                  disabled={loading}
                />
              </View>
            </View>

            {/* Nama Toko */}
            <View style={styles.inputGroup}>
              <FormInput
                label="Nama Toko"
                required
                value={formData.nama_toko}
                onChangeText={(value) => handleInputChange('nama_toko', value)}
                placeholder="Warung Siti Barokah"
                editable={!loading}
                error={errors.nama_toko}
                icon="storefront-outline"
              />
            </View>

            {/* Alamat Toko */}
            <View style={styles.inputGroup}>
              <Text style={[styles.fieldLabel, { color: textColor }]}>Alamat Toko *</Text>
              <TouchableOpacity
                style={[styles.mapPickerButton, { backgroundColor: inputBg, borderColor }]}
                onPress={() => setShowMapPickerToko(true)}
                disabled={loading}
              >
                <Ionicons name="map" size={20} color={primaryColor} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.mapPickerLabel, { color: primaryColor }]}>Klik untuk memilih lokasi alamat</Text>
                  <Text style={[styles.mapPickerValue, { color: textColor }]} numberOfLines={2}>
                    {formData.alamat_toko || 'Klik untuk memilih lokasi alamat'}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={textSubduedColor} />
              </TouchableOpacity>
              {errors.alamat_toko && (
                <Text style={styles.errorText}>{errors.alamat_toko}</Text>
              )}
            </View>

            {/* Status */}
            <View style={styles.inputGroup}>
              <Text style={[styles.fieldLabel, { color: textColor }]}>Status</Text>
              <View style={styles.statusContainer}>
                <TouchableOpacity
                  style={[
                    styles.statusOption,
                    { backgroundColor: optionBg, borderColor },
                    formData.status === 'aktif' && { backgroundColor: isDark ? '#064E3B40' : '#F0FDF4', borderColor: '#10B981' }
                  ]}
                  onPress={() => handleInputChange('status', 'aktif')}
                  disabled={loading}
                >
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={formData.status === 'aktif' ? '#10B981' : textSubduedColor}
                  />
                  <Text style={[
                    styles.statusText,
                    formData.status === 'aktif' && styles.statusTextActive
                  ]}>
                    Aktif
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.statusOption,
                    { backgroundColor: optionBg, borderColor },
                    formData.status === 'nonaktif' && { backgroundColor: isDark ? '#450A0A40' : '#FEF2F2', borderColor: '#EF4444' }
                  ]}
                  onPress={() => handleInputChange('status', 'nonaktif')}
                  disabled={loading}
                >
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color={formData.status === 'nonaktif' ? '#EF4444' : textSubduedColor}
                  />
                  <Text style={[
                    styles.statusText,
                    formData.status === 'nonaktif' && styles.statusTextInactive
                  ]}>
                    Nonaktif
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View style={[styles.footer, { backgroundColor: surfaceColor, borderTopColor: borderColor }]}>
        <TouchableOpacity
          style={[styles.submitButton, { backgroundColor: primaryColor }, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Menyimpan...' : 'Simpan'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Map Picker Modal - Alamat */}
      <MapPicker
        visible={showMapPicker}
        initialAddress={formData.alamat}
        initialLatitude={formData.latitude ? parseFloat(formData.latitude) : undefined}
        initialLongitude={formData.longitude ? parseFloat(formData.longitude) : undefined}
        onLocationSelect={(data) => {
          setFormData(prev => ({
            ...prev,
            alamat: data.address,
            latitude: data.latitude.toString(),
            longitude: data.longitude.toString(),
          }));
          if (errors.alamat) {
            setErrors(prev => ({ ...prev, alamat: '' }));
          }
        }}
        onClose={() => setShowMapPicker(false)}
      />

      {/* Map Picker Modal - Alamat Toko */}
      <MapPicker
        visible={showMapPickerToko}
        initialAddress={formData.alamat_toko}
        initialLatitude={formData.latitude_toko ? parseFloat(formData.latitude_toko) : undefined}
        initialLongitude={formData.longitude_toko ? parseFloat(formData.longitude_toko) : undefined}
        onLocationSelect={(data) => {
          setFormData(prev => ({
            ...prev,
            alamat_toko: data.address,
            latitude_toko: data.latitude.toString(),
            longitude_toko: data.longitude.toString(),
          }));
          if (errors.alamat_toko) {
            setErrors(prev => ({ ...prev, alamat_toko: '' }));
          }
        }}
        onClose={() => setShowMapPickerToko(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingVertical: 16 },
  formContainer: { gap: 16 },
  card: {},
  inputGroup: { marginBottom: 12 },
  fieldLabel: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  genderContainer: { flexDirection: 'row', gap: 12 },
  genderOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
  },
  genderOptionSelected: {},
  genderText: { fontSize: 14, fontWeight: '500' },
  genderTextSelected: {},
  errorText: { fontSize: 12, color: '#D32F2F', marginTop: 4, marginLeft: 4 },
  footer: { padding: 16, borderTopWidth: 1 },
  submitButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    elevation: 3,
  },
  submitButtonDisabled: { opacity: 0.7 },
  submitButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  mapPickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  mapPickerLabel: { fontSize: 12, fontWeight: '600' },
  mapPickerValue: { fontSize: 14, marginTop: 2 },
  datePickerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
  },
  dateIcon: { marginRight: 8 },
  statusContainer: { flexDirection: 'row', gap: 12 },
  statusOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
  },
  statusOptionSelected: {},
  statusText: { fontSize: 14, fontWeight: '500' },
  statusTextActive: { color: '#10B981', fontWeight: '600' },
  statusTextInactive: { color: '#EF4444', fontWeight: '600' },
});
