import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useAlert } from '../../contexts/AlertContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useThemeColor } from '../../hooks/use-theme-color';
import { apiService } from '../../services/api';
import AdminHeader from '../../components/AdminHeader';
import { Text } from '../../components/Text';
import DatePicker from '../../components/DatePicker';
import PelangganSheet from '../../components/PelangganSheet';
import BarangSheet from '../../components/BarangSheet';
import BarangInputModal from '../../components/BarangInputModal';

export default function AddTransaksiScreen() {
  const { token, user } = useAuth();
  const { showAlert } = useAlert();
  const { isDark } = useTheme();
  const params = useLocalSearchParams();
  const requestId = params.requestId;
  const transaksiId = params.transaksiId;
  const [pemasokId, setPemasokId] = useState(null);
  
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const cardBg = useThemeColor({}, 'surface');
  const tabActiveBg = useThemeColor({ light: '#E3F2FD', dark: '#1E293B' }, 'surface');
  const draftButtonBg = useThemeColor({ light: '#F1F5F9', dark: '#1E293B' }, 'surface');
  const inputBg = useThemeColor({}, 'background');
  const [formData, setFormData] = useState({
    tgl_transaksi: '',
    pelanggan_id: ''
  });
  const [barangList, setBarangList] = useState([]);
  const [pelangganList, setPelangganList] = useState([]);
  const [selectedPelanggan, setSelectedPelanggan] = useState(null);
  const [showPelangganSheet, setShowPelangganSheet] = useState(false);
  const [showBarangSheet, setShowBarangSheet] = useState(false);
  const [showBarangModal, setShowBarangModal] = useState(false);
  const [selectedBarangList, setSelectedBarangList] = useState<any[]>([]);
  const [items, setItems] = useState([]);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [editingItems, setEditingItems] = useState<number[]>([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isEditMultiSelect, setIsEditMultiSelect] = useState(false);
  const isEditMode = !!transaksiId;

  const getHeaderTitle = () => {
    if (isEditMode) return "Edit Draft";
    if (requestId) return "Proses Permintaan";
    return "Tambah Transaksi";
  };

  useEffect(() => {
    loadPemasokId();
    loadBarang();
  }, []);

  useEffect(() => {
    console.log('🔄 useEffect triggered:', { requestId, transaksiId, pelangganListLength: pelangganList.length });
    
    // Jika ada requestId, load data request
    if (requestId) {
      console.log('🔍 Processing requestId:', requestId);
      // Tunggu pelangganList ter-load dulu
      if (pelangganList.length > 0) {
        console.log('✅ Pelanggan list ready, loading request data');
        loadRequestData();
      } else {
        console.log('⏳ Waiting for pelanggan list to load...');
      }
    } 
    // Jika ada transaksiId, load data transaksi untuk edit
    else if (transaksiId) {
      if (pelangganList.length > 0) {
        loadTransaksiData();
      }
    }
    // Jika tidak ada requestId dan transaksiId, ini adalah transaksi baru langsung
    else if (pelangganList.length > 0) {
      // Set default tanggal hari ini untuk transaksi baru
      setFormData(prev => ({
        ...prev,
        tgl_transaksi: new Date().toISOString().split('T')[0]
      }));
    }
  }, [pelangganList, requestId, transaksiId]);

  useEffect(() => {
    console.log('📋 Items state changed:', items);
    console.log('📋 Items length:', items.length);
  }, [items]);

  useEffect(() => {
    // Buka modal saat ada barang terpilih dan sheet sudah tertutup
    if (!showBarangSheet && selectedBarangList.length > 0 && !showBarangModal) {
      setShowBarangModal(true);
    }
  }, [showBarangSheet, selectedBarangList, showBarangModal]);

  const loadBarang = async () => {
    try {
      const data = await apiService.getAllBarang(token);
      const activeBarang = data.filter(b => b.status === 'aktif');
      setBarangList(activeBarang);
    } catch (error) {
      console.error('Error loading barang:', error);
    }
  };

  const loadPemasokId = async () => {
    try {
      const userId = typeof user.id === 'string' ? parseInt(user.id) : user.id;
      if (isNaN(userId)) {
        console.error('Invalid user ID:', user.id);
        return;
      }
      const pemasokData = await apiService.getPenitipByUserId(token, userId);
      setPemasokId(pemasokData.id_penitip);
      
      const pelangganData = await apiService.getAllPelanggan(token);
      console.log('🔍 All pelanggan data:', pelangganData);
      console.log('🔍 Pemasok ID:', pemasokData.id_penitip);
      const filteredPelanggan = pelangganData.filter(p => p.id_penitip === pemasokData.id_penitip);
      console.log('🔍 Filtered pelanggan:', filteredPelanggan);
      setPelangganList(filteredPelanggan);
    } catch (error) {
      showAlert({ title: 'Error', message: 'Gagal memuat data pemasok', type: 'error' });
    }
  };

  const loadRequestData = async () => {
    try {
      console.log('🔄 Loading request data for requestId:', requestId);
      const requestData = await apiService.getRequestBarangById(token, Number(requestId));
      console.log('📦 Request data loaded:', requestData);
      
      const pelanggan = pelangganList.find(p => p.id_pelanggan === requestData.pelanggan_id);
      if (pelanggan) {
        console.log('👤 Pelanggan found:', pelanggan.nama);
        setSelectedPelanggan(pelanggan);
        setFormData(prev => ({ 
          ...prev, 
          pelanggan_id: pelanggan.id_pelanggan.toString(),
          // Tanggal transaksi bisa diisi sendiri oleh pemasok (tidak disabled)
          tgl_transaksi: new Date().toISOString().split('T')[0]
        }));
      }
      
      if (requestData.items && requestData.items.length > 0) {
        const requestItems = requestData.items.map(item => {
          console.log('📋 Processing item:', item);
          const barangId = item.id_barang || item.barang_id;
          const barangNama = item.nama_barang || item.nama || 'Barang Tidak Diketahui';
          const jumlah = (item.jumlah_dibutuhkan || item.jumlah || 1).toString();
          const harga = item.harga_estimasi || item.barang_harga || item.harga || 0;
          
          console.log('📋 Mapped item:', { barangId, barangNama, jumlah, harga });
          
          return {
            barang_id: barangId,
            barang_nama: barangNama,
            jumlah: jumlah,
            harga: harga
          };
        });
        console.log('📋 Request items mapped:', requestItems);
        setItems(requestItems);
      } else {
        console.log('⚠️ No items found in request data');
        console.log('📋 Full request data:', JSON.stringify(requestData, null, 2));
        setItems([]);
      }
    } catch (error) {
      console.error('❌ Error loading request data:', error);
      showAlert({ title: 'Error', message: 'Gagal memuat data request', type: 'error' });
    }
  };

  const loadTransaksiData = async () => {
    try {
      const transaksiData = await apiService.getTransaksiById(token, Number(transaksiId));
      
      if (transaksiData.status !== 'draft') {
        showAlert({ 
          title: 'Error', 
          message: 'Hanya transaksi draft yang bisa diedit',
          type: 'error',
          buttons: [{ text: 'OK', onPress: () => router.back() }]
        });
        return;
      }

      setFormData({
        tgl_transaksi: transaksiData.tgl_transaksi,
        pelanggan_id: transaksiData.pelanggan_id?.toString() || ''
      });

      if (transaksiData.pelanggan_id) {
        const pelanggan = pelangganList.find(p => p.id_pelanggan === transaksiData.pelanggan_id);
        if (pelanggan) setSelectedPelanggan(pelanggan);
      }

      const transaksiItems = transaksiData.items.map(item => ({
        barang_id: item.barang_id,
        barang_nama: item.barang_nama,
        jumlah: item.jumlah_dibutuhkan.toString(),
        harga: item.harga
      }));
      setItems(transaksiItems);
    } catch (error) {
      showAlert({ title: 'Error', message: 'Gagal memuat data transaksi', type: 'error' });
    }
  };

  const handlePelangganSelect = (pelanggan) => {
    setSelectedPelanggan(pelanggan);
    setFormData({ ...formData, pelanggan_id: pelanggan.id_pelanggan.toString() });
  };

  const handleBarangSelect = (barang) => {
    setSelectedBarangList(prev => {
      // Cek apakah barang sudah ada, jika ya jangan tambah lagi
      if (prev.find(b => b.id_barang === barang.id_barang)) {
        return prev;
      }
      return [...prev, barang];
    });
  };

  const handleBarangConfirm = (itemsWithQty: Array<{barang: any, jumlah: number}>) => {
    const newItems = itemsWithQty.map(item => ({
      barang_id: item.barang.id_barang,
      barang_nama: item.barang.nama,
      jumlah: item.jumlah.toString(),
      harga: item.barang.harga
    }));
    
    setItems(prev => [...prev, ...newItems]);
    setSelectedBarangList([]);
    setShowBarangModal(false);
  };

  const addItem = () => {
    setSelectedBarangList([]);
    setShowBarangSheet(true);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemPress = (index) => {
    if (isEditMultiSelect) {
      setEditingItems(prev => {
        if (prev.includes(index)) {
          return prev.filter(i => i !== index);
        }
        return [...prev, index];
      });
    } else {
      setEditingItems([index]);
      setShowEditModal(true);
    }
  };

  const handleItemLongPress = (index) => {
    setIsEditMultiSelect(true);
    setEditingItems([index]);
  };

  const handleEditConfirm = (itemsWithQty: Array<{barang: any, jumlah: number}>) => {
    const updatedItems = [...items];
    itemsWithQty.forEach((item, idx) => {
      const originalIndex = editingItems[idx];
      if (originalIndex !== undefined) {
        updatedItems[originalIndex] = {
          ...updatedItems[originalIndex],
          jumlah: item.jumlah.toString()
        };
      }
    });
    setItems(updatedItems);
    setEditingItems([]);
    setShowEditModal(false);
    setIsEditMultiSelect(false);
  };

  const handleCancelEditMultiSelect = () => {
    setIsEditMultiSelect(false);
    setEditingItems([]);
  };

  const handleConfirmEditSelection = () => {
    setShowEditModal(true);
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    
    if (field === 'barang_id') {
      const barang = barangList.find(b => b.id_barang === Number(value));
      if (barang) {
        newItems[index].harga = barang.harga;
      }
    }
    
    setItems(newItems);
  };

  const calculateTotal = () => {
    return items.reduce((total, item) => {
      const jumlah = Number(item.jumlah) || 0;
      const harga = Number(item.harga) || 0;
      return total + (jumlah * harga);
    }, 0);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.tgl_transaksi.trim()) newErrors.tgl_transaksi = 'Tanggal transaksi harus diisi';
    
    // Untuk transaksi dari request, pelanggan wajib ada
    // Untuk transaksi langsung, pelanggan opsional
    if (requestId && !formData.pelanggan_id) {
      newErrors.pelanggan_id = 'Pelanggan harus dipilih untuk permintaan ini';
    }
    
    if (items.length === 0) newErrors.items = 'Minimal 1 barang harus dipilih';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (isDraft = false) => {
    if (!isDraft && !validateForm()) return;

    if (isDraft) {
      if (!formData.tgl_transaksi.trim()) {
        showAlert({ title: 'Error', message: 'Tanggal transaksi harus diisi', type: 'error' });
        return;
      }
      if (items.length === 0) {
        showAlert({ title: 'Error', message: 'Minimal 1 barang harus dipilih', type: 'error' });
        return;
      }
    }

    setIsLoading(true);
    try {
      const transaksiData = {
        pemasok_id: pemasokId,
        pelanggan_id: formData.pelanggan_id ? Number(formData.pelanggan_id) : null,
        nominal: calculateTotal(),
        tgl_transaksi: formData.tgl_transaksi,
        status: isDraft ? 'draft' : 'unpaid',
        request_id: requestId ? Number(requestId) : null, // Tambahkan request_id
        items: items.map(item => ({
          barang_id: Number(item.barang_id),
          jumlah: Number(item.jumlah),
          harga: Number(item.harga)
        }))
      };

      if (isEditMode) {
        await apiService.updateTransaksi(token, Number(transaksiId), transaksiData);
      } else {
        await apiService.createTransaksi(token, transaksiData);
      }

      if (requestId && !isDraft) {
        try {
          await apiService.updateRequestBarangStatus(token, Number(requestId), 'proses', '');
        } catch (updateError) {
          console.error('Failed to update request status:', updateError);
        }
      }

      showAlert({
        title: 'Berhasil',
        message: isEditMode 
          ? (isDraft ? 'Draft berhasil diupdate' : 'Transaksi berhasil diupdate')
          : (isDraft ? 'Draft berhasil disimpan' : 'Transaksi berhasil diproses'),
        type: 'success',
        buttons: [{ text: 'OK', onPress: () => router.back() }]
      });
    } catch (error) {
      showAlert({ title: 'Error', message: error.message || 'Gagal menyimpan transaksi', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader title={getHeaderTitle()} borderBottom={true} />

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColor }]}>Tanggal Transaksi *</Text>
            <View style={[styles.datePickerContainer, { borderColor, backgroundColor: inputBg }]}>
              <Ionicons name="calendar" size={20} color={textSubduedColor} style={styles.dateIcon} />
              <DatePicker
                value={formData.tgl_transaksi}
                onDateChange={(date) => setFormData({ ...formData, tgl_transaksi: date })}
                disabled={isLoading}
                title="Pilih Tanggal Transaksi"
              />
            </View>
            {errors.tgl_transaksi && <Text style={styles.errorText}>{errors.tgl_transaksi}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColor }]}>Pelanggan {requestId ? '*' : ''}</Text>
            <TouchableOpacity
              style={[styles.pickerButton, { backgroundColor: requestId ? '#F5F5F5' : inputBg, borderColor: requestId ? '#E5E7EB' : borderColor }, requestId && styles.pickerButtonDisabled]}
              onPress={() => !requestId && setShowPelangganSheet(true)}
              disabled={isLoading || !!requestId}
              activeOpacity={requestId ? 1 : 0.7}
            >
              <Ionicons name="people-outline" size={20} color={requestId ? '#9CA3AF' : textSubduedColor} />
              <Text
                style={[
                  styles.pickerButtonText,
                  { color: requestId ? '#6B7280' : textColor },
                  !selectedPelanggan && [styles.pickerButtonPlaceholder, { color: textSubduedColor }],
                ]}
              >
                {selectedPelanggan ? selectedPelanggan.nama : "Pilih Pelanggan"}
              </Text>
              {!requestId && <Ionicons name="chevron-forward" size={20} color={textSubduedColor} />}
              {requestId && <Ionicons name="lock-closed" size={16} color="#9CA3AF" />}
            </TouchableOpacity>
            {errors.pelanggan_id && <Text style={styles.errorText}>{errors.pelanggan_id}</Text>}
          </View>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Item Barang</Text>
            {!requestId && isEditMultiSelect && editingItems.length > 0 && (
              <Text style={[styles.selectedCountText, { color: primaryColor }]}>{editingItems.length} dipilih</Text>
            )}
          </View>
          
          {items.length > 0 ? (
            <View style={[styles.itemsContainer, { backgroundColor: cardBg, borderColor }]}>
              {items.map((item, index) => {
                const isEditing = editingItems.includes(index);
                return (
                  <View 
                    key={index}
                    style={[
                      styles.itemRow, 
                      { borderBottomColor: borderColor },
                      index === items.length - 1 && styles.itemRowLast,
                      isEditing && [styles.itemRowSelected, { backgroundColor: tabActiveBg }]
                    ]}
                  >
                    <TouchableOpacity 
                      style={styles.itemContent}
                      onPress={() => {
                        if (requestId) {
                          // Navigasi ke detail barang saat memproses permintaan
                          const barangId = item.barang_id || item.id_barang;
                          console.log('🔍 Navigating to barang detail, ID:', barangId);
                          console.log('🔍 Item data:', item);
                          
                          if (!barangId) {
                            console.error('❌ No barang ID found in item:', item);
                            showAlert({ title: 'Error', message: 'ID barang tidak ditemukan', type: 'error' });
                            return;
                          }
                          
                          router.push(`/pemasok/barang-detail?id=${barangId}`);
                        } else {
                          // Edit item untuk transaksi biasa
                          console.log('✅ Item pressed:', index);
                          handleItemPress(index);
                        }
                      }}
                      onLongPress={() => {
                        if (!requestId) {
                          console.log('✅ Item long pressed:', index);
                          handleItemLongPress(index);
                        }
                      }}
                      activeOpacity={0.7}
                    >
                      {isEditing && (
                        <View style={styles.itemCheckmark} pointerEvents="none">
                          <Ionicons name="checkmark-circle" size={20} color={primaryColor} />
                        </View>
                      )}
                      <View style={styles.itemLeft} pointerEvents="none">
                        <Text style={[styles.itemName, { color: textColor }]}>{item.barang_nama}</Text>
                        <View style={styles.itemDetails}>
                          <Text style={[styles.itemQty, { color: textSubduedColor }]}>{item.jumlah}x</Text>
                          <Text style={[styles.itemUnitPrice, { color: textSubduedColor }]}>Rp {Number(item.harga).toLocaleString('id-ID')}</Text>
                        </View>
                      </View>
                      <View style={styles.itemRight} pointerEvents="none">
                        <Text style={[styles.itemPrice, { color: textColor }]}>Rp {(Number(item.jumlah) * Number(item.harga)).toLocaleString('id-ID')}</Text>
                        {requestId && (
                          <Ionicons name="chevron-forward" size={16} color={textSubduedColor} style={{ marginLeft: 8 }} />
                        )}
                      </View>
                    </TouchableOpacity>
                    {!requestId && (
                      <TouchableOpacity 
                        onPress={() => {
                          console.log('✅ Delete pressed:', index);
                          removeItem(index);
                        }} 
                        style={styles.deleteBtn}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      >
                        <Ionicons name="close-circle" size={20} color={textSubduedColor} />
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={[styles.emptyItemsContainer, { backgroundColor: cardBg, borderColor }]}>
              <Ionicons name="cube-outline" size={32} color={textSubduedColor} />
              <Text style={[styles.emptyItemsText, { color: textSubduedColor }]}>
                {requestId ? 'Memuat barang dari permintaan...' : 'Belum ada barang dipilih'}
              </Text>
              {requestId && (
                <Text style={[styles.emptyItemsSubText, { color: textSubduedColor }]}>
                  Jika barang tidak muncul, coba refresh halaman
                </Text>
              )}
            </View>
          )}

          {isEditMultiSelect && editingItems.length > 0 && !requestId && (
            <View style={styles.editButtonContainer}>
              <TouchableOpacity style={[styles.cancelEditButton, { backgroundColor: draftButtonBg }]} onPress={handleCancelEditMultiSelect}>
                <Text style={[styles.cancelEditButtonText, { color: textSubduedColor }]}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.confirmEditButton, { backgroundColor: primaryColor }]} onPress={handleConfirmEditSelection}>
                <Text style={styles.confirmEditButtonText}>Edit</Text>
              </TouchableOpacity>
            </View>
          )}

          {!requestId && (
            <TouchableOpacity 
              style={[styles.addItemButton, { borderColor: primaryColor, backgroundColor: 'transparent' }]} 
              onPress={addItem} 
              disabled={isLoading}
              activeOpacity={0.7}
            >
              <Ionicons name="add-circle-outline" size={24} color={primaryColor} />
              <Text style={[styles.addItemText, { color: primaryColor }]}>Tambah Item</Text>
            </TouchableOpacity>
          )}
          {errors.items && <Text style={styles.errorText}>{errors.items}</Text>}
        </View>
      </ScrollView>
      
      <PelangganSheet
        visible={showPelangganSheet}
        onClose={() => setShowPelangganSheet(false)}
        title="Pilih Pelanggan"
        pelangganList={pelangganList}
        onSelect={handlePelangganSelect}
      />

      <BarangSheet
        visible={showBarangSheet}
        onClose={() => {
          setShowBarangSheet(false);
        }}
        title="Pilih Barang"
        barangList={barangList}
        onSelect={handleBarangSelect}
        selectedBarangIds={items.map(item => Number(item.barang_id))}
      />

      <BarangInputModal
        visible={showBarangModal}
        onClose={() => {
          setShowBarangModal(false);
          setSelectedBarangList([]);
        }}
        barangList={selectedBarangList}
        onConfirm={handleBarangConfirm}
      />

      <BarangInputModal
        visible={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditingItems([]);
          setIsEditMultiSelect(false);
        }}
        barangList={editingItems.map(idx => ({
          ...items[idx],
          id: items[idx].barang_id,
          nama: items[idx].barang_nama,
          harga: items[idx].harga,
          initialJumlah: Number(items[idx].jumlah)
        }))}
        onConfirm={handleEditConfirm}
      />

      
      {items.length > 0 && !isEditMode && (
        <View style={[styles.totalBar, { backgroundColor: primaryColor }]}>
          <Text style={styles.totalLabel}>Total Nominal</Text>
          <Text style={styles.totalValue}>Rp {calculateTotal().toLocaleString('id-ID')}</Text>
        </View>
      )}
      
      <View style={[styles.buttonContainer, { backgroundColor: surfaceColor, borderTopColor: borderColor }]}>
        <TouchableOpacity
          style={[styles.draftButton, { backgroundColor: draftButtonBg }, isLoading && styles.saveButtonDisabled]}
          onPress={() => handleSave(true)}
          disabled={isLoading}
        >
          <Ionicons name="document-outline" size={18} color={textSubduedColor} />
          <Text style={[styles.draftButtonText, { color: textSubduedColor }]}>Simpan Draft</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: primaryColor }, isLoading && styles.saveButtonDisabled]}
          onPress={() => handleSave(false)}
          disabled={isLoading}
        >
          <Text style={styles.saveButtonText}>{isLoading ? 'Memproses...' : 'Proses'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: { flex: 1, paddingHorizontal: 20 },
  formContainer: { paddingVertical: 20 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  datePickerContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 8, minHeight: 50 },
  dateIcon: { marginLeft: 12, marginRight: 8 },
  errorText: { fontSize: 12, color: '#f44336', marginTop: 4, marginLeft: 4 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '600' },
  selectedCountText: { fontSize: 13, fontWeight: '600' },
  itemsContainer: {
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  itemRowLast: {
    borderBottomWidth: 0,
  },
  itemRowSelected: {},
  itemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemCheckmark: { marginRight: 8 },
  itemLeft: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  itemDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemUnitPrice: {
    fontSize: 12,
    fontWeight: '500',
  },
  itemQty: {
    fontSize: 12,
    fontWeight: '500',
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 'auto',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
  },
  deleteBtn: {
    padding: 2,
    marginLeft: 4,
  },
  addItemButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderWidth: 1, borderRadius: 8, borderStyle: 'dashed' },
  addItemButtonDisabled: { borderStyle: 'solid', opacity: 0.6 },
  addItemText: { fontSize: 14, fontWeight: '600', marginLeft: 8 },
  emptyItemsContainer: {
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyItemsText: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyItemsSubText: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  totalBar: { paddingHorizontal: 20, paddingVertical: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 16, fontWeight: '600', color: '#FFFFFF' },
  totalValue: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' },
  buttonContainer: { flexDirection: 'row', gap: 12, padding: 20, borderTopWidth: 1, paddingBottom: 30 },
  draftButton: { flex: 1, paddingVertical: 16, borderRadius: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6 },
  draftButtonText: { fontSize: 16, fontWeight: '600' },
  saveButton: { flex: 1, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  pickerButtonText: {
    flex: 1,
    fontSize: 14,
  },
  pickerButtonPlaceholder: {},
  pickerButtonDisabled: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E5E7EB',
  },
  datePickerContainerDisabled: {
    backgroundColor: '#F5F5F5',
    borderColor: '#F1F5F9',
  },
  lockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
  },
  lockedText: {
    fontSize: 11,
    fontWeight: '600',
  },
  editButtonContainer: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  cancelEditButton: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  cancelEditButtonText: { fontSize: 14, fontWeight: '600' },
  confirmEditButton: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  confirmEditButtonText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
});
