import React, { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useAlert } from '../../contexts/AlertContext';
import { useTheme } from '../../contexts/ThemeContext';
import { apiService } from '../../services/api';
import AdminHeader from '../../components/AdminHeader';
import { Text } from '../../components/Text';
import { FormInput, FormTextArea } from '../../components/FormInput';
import MapPicker from '../../components/MapPicker';
import DatePicker from '../../components/DatePicker';
import { SkeletonForm } from '../../components/SkeletonLoader';
import { formatPhoneDisplay, normalizePhoneNumber, validatePhoneNumber } from '../../utils/phoneFormatter';
import { useThemeColor } from '../../hooks/use-theme-color';

export default function EditPemasokScreen() {
  const { pemasokId } = useLocalSearchParams();
  const { token } = useAuth();
  const { showAlert } = useAlert();
  const { isDark } = useTheme();
  
  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const [formData, setFormData] = useState({
    no_telpon: '',
    email: '',
    password: '',
    nama: '',
    jenis_kelamin: '',
    alamat: '',
    tgl_lahir: '',
    latitude: '',
    longitude: '',
    status: 'aktif',
  });
  const [loading, setLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);

  useEffect(() => {
    loadPemasokData();
  }, []);

  const loadPemasokData = async () => {
    try {
      setIsLoadingData(true);
      const data = await apiService.getPemasokDetail(token, pemasokId);
      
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
        latitude: data.latitude || '',
        longitude: data.longitude || '',
        status: data.status || 'aktif',
      });
    } catch (error) {
      showAlert({ title: 'Error', message: 'Gagal memuat data pemasok', type: 'error' });
      router.back();
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};
    
    if (!formData.nama.trim()) newErrors.nama = 'Nama harus diisi';
    if (!formData.jenis_kelamin) newErrors.jenis_kelamin = 'Jenis kelamin harus dipilih';
    if (!formData.no_telpon.trim()) newErrors.no_telpon = 'Nomor telepon harus diisi';
    if (!formData.email.trim()) newErrors.email = 'Email harus diisi';
    if (!formData.alamat.trim()) newErrors.alamat = 'Alamat harus diisi';
    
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
      await apiService.updatePemasok(token!, pemasokId, submitData);
      
      showAlert({
        title: 'Berhasil',
        message: 'Data pemasok berhasil diupdate',
        type: 'success',
        buttons: [
          {
            text: 'OK',
            onPress: () => router.back()
          }
        ]
      });
      
    } catch (error) {
      showAlert({ title: 'Error', message: error.message || 'Gagal mengupdate data pemasok', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneChange = (value: string) => {
    handleInputChange('no_telpon', value);
  };

  if (isLoadingData) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={backgroundColor} translucent={false} />
        <AdminHeader 
          title="Edit Pemasok" 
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
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={backgroundColor} translucent={false} />
      <AdminHeader 
        title="Edit Pemasok" 
        showBackButton={true}
        onBackPress={() => router.back()}
        borderBottom={true}
      />

      <ScrollView 
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
      >
        <View style={styles.formContainer}>
          {/* Card Container */}
          <View style={styles.card}>
            
            {/* Nama */}
            <View style={styles.inputGroup}>
              <FormInput
                value={formData.nama}
                onChangeText={(value) => handleInputChange('nama', value)}
                placeholder="Ahmad Yani"
                editable={!loading}
                error={errors.nama}
                icon="person-outline"
                label="Nama Lengkap *"
              />
            </View>

            {/* Jenis Kelamin */}
            <View style={styles.inputGroup}>
              <Text style={[styles.fieldLabel, { color: textColor }]}>Jenis Kelamin *</Text>
              <View style={styles.genderContainer}>
                <TouchableOpacity
                  style={[
                    styles.genderOption,
                    { backgroundColor: surfaceSubduedColor, borderColor },
                    formData.jenis_kelamin === 'laki_laki' && { backgroundColor: isDark ? '#1E3A8A15' : '#E3F2FD', borderColor: primaryColor }
                  ]}
                  onPress={() => handleInputChange('jenis_kelamin', 'laki_laki')}
                  disabled={loading}
                >
                  <Ionicons 
                    name="male" 
                    size={22} 
                    color={formData.jenis_kelamin === 'laki_laki' ? primaryColor : (isDark ? '#94A3B8' : '#666')} 
                  />
                  <Text style={[
                    styles.genderText,
                    { color: isDark ? '#E2E8F0' : '#666666' },
                    formData.jenis_kelamin === 'laki_laki' && { color: primaryColor, fontWeight: '600' }
                  ]}>
                    Laki-laki
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.genderOption,
                    { backgroundColor: surfaceSubduedColor, borderColor },
                    formData.jenis_kelamin === 'perempuan' && { backgroundColor: isDark ? '#1E3A8A15' : '#E3F2FD', borderColor: primaryColor }
                  ]}
                  onPress={() => handleInputChange('jenis_kelamin', 'perempuan')}
                  disabled={loading}
                >
                  <Ionicons 
                    name="female" 
                    size={22} 
                    color={formData.jenis_kelamin === 'perempuan' ? primaryColor : (isDark ? '#94A3B8' : '#666')} 
                  />
                  <Text style={[
                    styles.genderText,
                    { color: isDark ? '#E2E8F0' : '#666666' },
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
                value={formData.no_telpon}
                onChangeText={handlePhoneChange}
                placeholder="08123456789"
                keyboardType="phone-pad"
                editable={!loading}
                error={errors.no_telpon}
                icon="call-outline"
                label="Nomor Telepon *"
              />
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <FormInput
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
                placeholder="ahmad@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
                error={errors.email}
                icon="mail-outline"
                label="Email *"
              />
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <FormInput
                value={formData.password}
                onChangeText={(value) => handleInputChange('password', value)}
                placeholder="password123"
                secureTextEntry={!isPasswordVisible}
                editable={!loading}
                error={errors.password}
                icon="lock-closed-outline"
                rightIcon={isPasswordVisible ? "eye-off-outline" : "eye-outline"}
                onRightIconPress={() => setIsPasswordVisible(!isPasswordVisible)}
                label="Password"
              />
            </View>

            {/* Tanggal Lahir */}
            <View style={styles.inputGroup}>
              <Text style={[styles.fieldLabel, { color: textColor }]}>Tanggal Lahir</Text>
              <View style={[styles.datePickerWrapper, { backgroundColor: surfaceColor, borderColor }]}>
                <Ionicons name="calendar-outline" size={20} color={isDark ? '#94A3B8' : '#666'} style={styles.dateIcon} />
                <DatePicker
                  value={formData.tgl_lahir}
                  onDateChange={(value) => handleInputChange('tgl_lahir', value)}
                  placeholder="01 Januari 2026"
                  disabled={loading}
                />
              </View>
            </View>

            {/* Alamat */}
            <View style={styles.inputGroup}>
              <Text style={[styles.fieldLabel, { color: textColor }]}>Alamat *</Text>
              <TouchableOpacity 
                style={[styles.mapPickerButton, { backgroundColor: surfaceColor, borderColor }]}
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
                <Ionicons name="chevron-forward" size={20} color={isDark ? '#64748B' : '#999'} />
              </TouchableOpacity>
              {errors.alamat && (
                <Text style={styles.errorText}>{errors.alamat}</Text>
              )}
            </View>

            {/* Status */}
            <View style={styles.inputGroup}>
              <Text style={[styles.fieldLabel, { color: textColor }]}>Status</Text>
              <View style={styles.statusContainer}>
                <TouchableOpacity
                  style={[
                    styles.statusOption,
                    { backgroundColor: surfaceSubduedColor, borderColor },
                    formData.status === 'aktif' && { backgroundColor: isDark ? '#064E3B' : '#F0FDF4', borderColor: '#10B981' }
                  ]}
                  onPress={() => handleInputChange('status', 'aktif')}
                  disabled={loading}
                >
                  <Ionicons 
                    name="checkmark-circle" 
                    size={20} 
                    color={formData.status === 'aktif' ? '#10B981' : (isDark ? '#94A3B8' : '#666')} 
                  />
                  <Text style={[
                    styles.statusText,
                    { color: isDark ? '#E2E8F0' : '#666666' },
                    formData.status === 'aktif' && { color: '#10B981', fontWeight: '600' }
                  ]}>
                    Aktif
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.statusOption,
                    { backgroundColor: surfaceSubduedColor, borderColor },
                    formData.status === 'nonaktif' && { backgroundColor: isDark ? '#451A1A' : '#FEF2F2', borderColor: '#EF4444' }
                  ]}
                  onPress={() => handleInputChange('status', 'nonaktif')}
                  disabled={loading}
                >
                  <Ionicons 
                    name="close-circle" 
                    size={20} 
                    color={formData.status === 'nonaktif' ? '#EF4444' : (isDark ? '#94A3B8' : '#666')} 
                  />
                  <Text style={[
                    styles.statusText,
                    { color: isDark ? '#E2E8F0' : '#666666' },
                    formData.status === 'nonaktif' && { color: '#EF4444', fontWeight: '600' }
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
      <View style={[styles.footer, { backgroundColor: surfaceColor }]}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            { backgroundColor: primaryColor },
            loading && styles.submitButtonDisabled
          ]}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <>
              <Ionicons name="sync" size={20} color="#FFF" style={styles.loadingIcon} />
              <Text style={styles.submitButtonText}>Menyimpan...</Text>
            </>
          ) : (
            <>
              <Text style={styles.submitButtonText}>Simpan</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Map Picker Modal */}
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
    </View>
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
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  formContainer: {
    gap: 16,
  },
  card: {
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  inputGroup: {
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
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
  genderOptionSelected: {
    backgroundColor: '#E3F2FD',
    borderColor: '#2196F3',
  },
  genderText: {
    fontSize: 14,
    fontWeight: '500',
  },
  genderTextSelected: {
    color: '#2196F3',
    fontWeight: '600',
  },
  errorText: {
    fontSize: 12,
    color: '#D32F2F',
    marginTop: 4,
    marginLeft: 4,
  },
  infoCard: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#1976D2',
    lineHeight: 18,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingIcon: {
    transform: [{ rotate: '0deg' }],
  },
  mapPickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  mapPickerLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  mapPickerValue: {
    fontSize: 14,
    marginTop: 2,
  },
  datePickerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
  },
  dateIcon: {
    marginRight: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 12,
  },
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
  statusOptionSelected: {
    backgroundColor: '#F0FDF4',
    borderColor: '#10B981',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  statusTextActive: {
    color: '#10B981',
    fontWeight: '600',
  },
  statusTextInactive: {
    color: '#EF4444',
    fontWeight: '600',
  },
});