// Contoh penggunaan MapPicker di form
// Tambahkan di file form create/edit pemasok atau pelanggan

import React, { useState } from 'react';
import { View, TouchableOpacity, Modal } from 'react-native';
import { Text } from './Text';
import { Ionicons } from '@expo/vector-icons';
import MapPicker from './MapPicker';

// Di dalam component form:
const [showMapPicker, setShowMapPicker] = useState(false);
const [formData, setFormData] = useState({
  alamat: '',
  latitude: null,
  longitude: null,
});

// Handler untuk membuka map picker
const handleOpenMapPicker = () => {
  setShowMapPicker(true);
};

// Handler untuk menerima hasil dari map picker
const handleLocationSelect = (data) => {
  setFormData({
    ...formData,
    alamat: data.address,
    latitude: data.latitude,
    longitude: data.longitude,
  });
};

// Render di form:
<View>
  <Text>Alamat</Text>
  <TouchableOpacity 
    onPress={handleOpenMapPicker}
    style={{
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      backgroundColor: '#F8FAFC',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#E2E8F0',
    }}
  >
    <Ionicons name="location-outline" size={20} color="#64748B" />
    <Text style={{ flex: 1, marginLeft: 8, color: formData.alamat ? '#1E293B' : '#94A3B8' }}>
      {formData.alamat || 'Pilih lokasi dari peta'}
    </Text>
    <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
  </TouchableOpacity>

  <Modal visible={showMapPicker} animationType="slide">
    <MapPicker
      initialAddress={formData.alamat}
      initialLatitude={formData.latitude}
      initialLongitude={formData.longitude}
      onLocationSelect={handleLocationSelect}
      onClose={() => setShowMapPicker(false)}
    />
  </Modal>
</View>
