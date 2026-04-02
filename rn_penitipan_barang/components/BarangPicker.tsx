import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, FlatList, TextInput, ActivityIndicator, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';

interface Barang {
  id: number;
  nama: string;
  harga: number;
  stok: number;
}

interface BarangPickerProps {
  value: Barang | null;
  onBarangChange: (barang: Barang | null) => void;
  placeholder?: string;
  disabled?: boolean;
  title?: string;
  token: string;
}

export default function BarangPicker({ 
  value, 
  onBarangChange, 
  placeholder = "Pilih barang", 
  disabled = false, 
  title = "Pilih Barang",
  token 
}: BarangPickerProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [barangList, setBarangList] = useState<Barang[]>([]);
  const [filteredBarang, setFilteredBarang] = useState<Barang[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const slideAnim = useState(new Animated.Value(0))[0];
  const opacityAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    if (showPicker) {
      loadBarang();
      // Show animation
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Hide animation
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [showPicker]);

  useEffect(() => {
    filterBarang();
  }, [searchQuery, barangList]);

  const loadBarang = async () => {
    try {
      setLoading(true);
      const data = await apiService.getAllBarang(token);
      setBarangList(data);
    } catch (error) {
      console.error('Error loading barang:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterBarang = () => {
    if (!searchQuery.trim()) {
      setFilteredBarang(barangList);
      return;
    }

    const filtered = barangList.filter((barang) =>
      barang.nama.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredBarang(filtered);
  };

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowPicker(false);
      setSearchQuery('');
    });
  };

  const handleBarangSelect = (barang: Barang) => {
    onBarangChange(barang);
    handleClose();
  };

  const formatPrice = (price: number) => {
    return `Rp ${price.toLocaleString('id-ID')}`;
  };

  const renderBarangItem = ({ item }: { item: Barang }) => (
    <TouchableOpacity
      style={[
        styles.barangItem,
        value?.id === item.id && styles.barangItemSelected
      ]}
      onPress={() => handleBarangSelect(item)}
    >
      <View style={styles.barangInfo}>
        <Text style={styles.barangName}>{item.nama}</Text>
        <Text style={styles.barangPrice}>{formatPrice(item.harga)}</Text>
        <Text style={styles.barangStock}>Stok: {item.stok}</Text>
      </View>
      {value?.id === item.id && (
        <Ionicons name="checkmark-circle" size={24} color="#2196F3" />
      )}
    </TouchableOpacity>
  );

  return (
    <>
      <TouchableOpacity
        style={[styles.pickerButton, disabled && styles.pickerButtonDisabled]}
        onPress={() => !disabled && setShowPicker(true)}
        disabled={disabled}
      >
        <Ionicons name="cube" size={20} color="#666" style={styles.icon} />
        <Text style={[styles.pickerText, !value && styles.placeholderText]}>
          {value ? value.nama : placeholder}
        </Text>
        <Ionicons name="chevron-down" size={16} color="#666" />
      </TouchableOpacity>

      <Modal
        visible={showPicker}
        transparent
        animationType="none"
        onRequestClose={handleClose}
      >
        <Animated.View style={[styles.modalOverlay, { opacity: opacityAnim }]}>
          <Animated.View style={[
            styles.modalContent,
            {
              transform: [
                {
                  translateY: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [300, 0],
                  }),
                },
                {
                  scale: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.9, 1],
                  }),
                },
              ],
            },
          ]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{title}</Text>
              <TouchableOpacity onPress={handleClose}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color="#666" />
              <TextInput
                style={styles.searchInput}
                placeholder="Cari Barang"
                placeholderTextColor="#666"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2196F3" />
                <Text style={styles.loadingText}>Memuat data barang...</Text>
              </View>
            ) : (
              <FlatList
                data={filteredBarang}
                renderItem={renderBarangItem}
                keyExtractor={(item) => item.id.toString()}
                style={styles.barangList}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <View style={styles.emptyContainer}>
                    <Ionicons name="cube-outline" size={48} color="#ccc" />
                    <Text style={styles.emptyText}>
                      {searchQuery ? "Barang tidak ditemukan" : "Belum ada barang"}
                    </Text>
                  </View>
                }
              />
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleClose}
              >
                <Text style={styles.cancelButtonText}>Batal</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: 'white',
    minHeight: 50,
  },
  pickerButtonDisabled: {
    opacity: 0.6,
  },
  icon: {
    marginRight: 15,
  },
  pickerText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  placeholderText: {
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    marginBottom: 15,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 14,
  },
  barangList: {
    maxHeight: 300,
  },
  barangItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  barangItemSelected: {
    backgroundColor: '#E3F2FD',
  },
  barangInfo: {
    flex: 1,
  },
  barangName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  barangPrice: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '500',
    marginBottom: 2,
  },
  barangStock: {
    fontSize: 12,
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 10,
    color: '#666',
    fontSize: 14,
  },
  modalActions: {
    marginTop: 20,
  },
  cancelButton: {
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
});