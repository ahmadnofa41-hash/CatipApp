import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';
import { router } from 'expo-router';
import { getBottomButtonPadding, SCREEN_SIZES } from '../utils/responsive';
import BarangPicker from '../components/BarangPicker';
import { Text } from '../components/Text';

interface Barang {
  id: number;
  nama: string;
  harga: number;
  stok: number;
}

const bottomPadding = getBottomButtonPadding();

export default function CreateRequestScreen() {
  const { token, user } = useAuth();
  const [formData, setFormData] = useState({
    barang: null as Barang | null,
    deskripsi: '',
    jumlah_dibutuhkan: '',
    harga_estimasi: '',
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: string, value: string | Barang | null) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!formData.barang) {
      Alert.alert('Error', 'Barang harus dipilih');
      return false;
    }
    if (!formData.jumlah_dibutuhkan.trim() || isNaN(Number(formData.jumlah_dibutuhkan))) {
      Alert.alert('Error', 'Jumlah dibutuhkan harus berupa angka');
      return false;
    }
    if (formData.harga_estimasi && isNaN(Number(formData.harga_estimasi))) {
      Alert.alert('Error', 'Harga estimasi harus berupa angka');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      if (!token) {
        Alert.alert('Error', 'Token tidak ditemukan');
        return;
      }

      // Get pelanggan profile first
      const pelangganProfile = await apiService.getPelangganByUserId(token, user?.userId || 0);
      
      const requestData = {
        pelanggan_id: pelangganProfile.id,
        barang_id: formData.barang!.id,
        nama_barang: formData.barang!.nama,
        deskripsi: formData.deskripsi.trim() || undefined,
        jumlah_dibutuhkan: parseInt(formData.jumlah_dibutuhkan),
        harga_estimasi: formData.harga_estimasi ? parseFloat(formData.harga_estimasi) : undefined,
        status: 'pending' as const,
      };

      await apiService.createRequestBarang(token, requestData);
      
      Alert.alert(
        'Sukses', 
        'Request barang berhasil dibuat',
        [
          {
            text: 'OK',
            onPress: () => router.push('/my-requests')
          }
        ]
      );
    } catch (error) {
      console.error('Error creating request:', error);
      Alert.alert('Error', 'Gagal membuat request barang');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Text variant="h3" style={styles.title}>Request Barang Baru</Text>
        
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text variant="label" style={styles.label}>Pilih Barang *</Text>
            <BarangPicker
              value={formData.barang}
              onBarangChange={(barang) => handleInputChange('barang', barang)}
              placeholder="Pilih barang dari daftar"
              title="Pilih Barang"
              token={token!}
              disabled={loading}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text variant="label" style={styles.label}>Jumlah Dibutuhkan *</Text>
            <TextInput
              style={styles.input}
              value={formData.jumlah_dibutuhkan}
              onChangeText={(value) => handleInputChange('jumlah_dibutuhkan', value)}
              placeholder="Masukkan jumlah"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text variant="label" style={styles.label}>Harga Estimasi (Opsional)</Text>
            <TextInput
              style={styles.input}
              value={formData.harga_estimasi}
              onChangeText={(value) => handleInputChange('harga_estimasi', value)}
              placeholder="Masukkan estimasi harga"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text variant="label" style={styles.label}>Deskripsi (Opsional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.deskripsi}
              onChangeText={(value) => handleInputChange('deskripsi', value)}
              placeholder="Masukkan deskripsi barang"
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.submitButton, loading && styles.disabledButton]}
              onPress={handleSubmit}
              disabled={loading}
            >
              <Text variant="button" style={styles.submitButtonText}>
                {loading ? 'Mengirim...' : 'Kirim Request'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
    color: '#333',
  },
  form: {
    flex: 1,
    paddingHorizontal: SCREEN_SIZES.SMALL ? 15 : 20,
    paddingTop: 16,
  },
  buttonContainer: {
    ...bottomPadding,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
    color: '#333',
  },
  textArea: {
    height: 100,
    paddingTop: 12,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});