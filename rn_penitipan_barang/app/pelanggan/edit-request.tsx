import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useAlert } from '../../contexts/AlertContext';
import { useTheme } from '../../contexts/ThemeContext';
import { apiService } from '../../services/api';
import AdminHeader from '../../components/AdminHeader';
import { Text } from '../../components/Text';
import DatePicker from '../../components/DatePicker';
import BarangSheet from '../../components/BarangSheet';
import BarangInputModal from '../../components/BarangInputModal';
import { useThemeColor } from '../../hooks/use-theme-color';

export default function EditRequestScreen() {
  const { id } = useLocalSearchParams();
  const { token } = useAuth();
  const { showAlert } = useAlert();
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    tanggal_request: '',
    tanggal_pengiriman_diinginkan: ''
  });
  const [barangList, setBarangList] = useState([]);
  const [showBarangSheet, setShowBarangSheet] = useState(false);
  const [showBarangModal, setShowBarangModal] = useState(false);
  const [selectedBarangList, setSelectedBarangList] = useState<any[]>([]);
  const [items, setItems] = useState([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [editingItems, setEditingItems] = useState<number[]>([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isEditMultiSelect, setIsEditMultiSelect] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const cardBg = useThemeColor({}, 'surface');
  const tabActiveBg = useThemeColor({ light: '#E3F2FD', dark: '#1E293B' }, 'surface');
  const draftButtonBg = useThemeColor({ light: '#F1F5F9', dark: '#1E293B' }, 'surface');
  const inputBg = useThemeColor({}, 'background');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!showBarangSheet && selectedBarangList.length > 0 && !showBarangModal) {
      setShowBarangModal(true);
    }
  }, [showBarangSheet, selectedBarangList, showBarangModal]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [requestData, barang] = await Promise.all([
        apiService.getRequestBarangById(token, Number(id)) as Promise<any>,
        apiService.getAllBarang(token)
      ]);

      setFormData({
        tanggal_request: requestData.tanggal_request || new Date().toISOString().split('T')[0],
        tanggal_pengiriman_diinginkan: requestData.tanggal_pengiriman_diinginkan || ''
      });

      const mappedItems = requestData.items?.map(item => ({
        barang_id: item.barang_id,
        barang_nama: item.nama_barang,
        jumlah: item.jumlah_dibutuhkan.toString(),
        harga: item.harga_estimasi || 0
      })) || [];
      setItems(mappedItems);

      const activeBarang = barang.filter(b => b.status === 'aktif');
      setBarangList(activeBarang);
    } catch (error) {
      showAlert({ title: 'Error', message: 'Gagal memuat data', type: 'error' });
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleBarangSelect = (barang) => {
    setSelectedBarangList(prev => {
      if (prev.find(b => b.id_barang === barang.id_barang)) {
        return prev;
      }
      return [...prev, barang];
    });
  };

  const handleBarangConfirm = (itemsWithQty: Array<{ barang: any, jumlah: number }>) => {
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
    setEditingItems([]);
    setIsEditMultiSelect(false);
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

  const handleEditConfirm = (itemsWithQty: Array<{ barang: any, jumlah: number }>) => {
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

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (items.length === 0) newErrors.items = 'Minimal 1 barang harus dipilih';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateTotal = () => {
    return items.reduce((total, item) => {
      const jumlah = Number(item.jumlah) || 0;
      const harga = Number(item.harga) || 0;
      return total + (jumlah * harga);
    }, 0);
  };

  const handleSubmit = async (isDraft = false) => {
    if (!isDraft && !validateForm()) return;
    if (isDraft && items.length === 0) {
      showAlert({ title: 'Error', message: 'Minimal 1 barang harus dipilih', type: 'error' });
      return;
    }

    if (isDraft) {
      setIsSavingDraft(true);
    } else {
      setIsSubmitting(true);
    }

    try {
      const requestData: any = {
        status: isDraft ? 'draft' : 'pending',
        items: items.map(item => ({
          barang_id: Number(item.barang_id),
          jumlah_dibutuhkan: Number(item.jumlah),
          harga_estimasi: Number(item.harga)
        }))
      };

      if (formData.tanggal_pengiriman_diinginkan) {
        requestData.tanggal_pengiriman_diinginkan = formData.tanggal_pengiriman_diinginkan.split('T')[0];
      }

      await apiService.updateRequestBarang(token, Number(id), requestData);
      showAlert({
        title: 'Berhasil',
        message: isDraft ? 'Draft berhasil disimpan' : 'Permintaan barang berhasil diperbarui',
        type: 'success',
        buttons: [{ text: 'OK', onPress: () => router.back() }]
      });
    } catch (error) {
      showAlert({ title: 'Error', message: error.message || 'Gagal memperbarui permintaan', type: 'error' });
    } finally {
      setIsSavingDraft(false);
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <AdminHeader title="Edit Permintaan" showBackButton onBackPress={() => router.back()} borderBottom={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={primaryColor} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <AdminHeader title="Edit Permintaan" showBackButton onBackPress={() => router.back()} borderBottom={true} />

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColor }]}>Tanggal Permintaan</Text>
            <View style={[styles.datePickerContainer, styles.datePickerContainerDisabled, { borderColor, backgroundColor: isDark ? '#1E293B' : '#f5f5f5' }]}>
              <Ionicons name="calendar" size={20} color={textSubduedColor} style={styles.dateIcon} />
              <DatePicker
                value={formData.tanggal_request}
                onDateChange={() => { }}
                disabled={true}
                title="Tanggal Permintaan"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColor }]}>Tanggal Permintaan Pengiriman</Text>
            <View style={[styles.datePickerContainer, { borderColor, backgroundColor: inputBg }]}>
              <Ionicons name="calendar" size={20} color={textSubduedColor} style={styles.dateIcon} />
              <DatePicker
                value={formData.tanggal_pengiriman_diinginkan}
                onDateChange={(date) => setFormData({ ...formData, tanggal_pengiriman_diinginkan: date })}
                disabled={isSubmitting || isSavingDraft}
                title="Pilih Tanggal Pengiriman"
              />
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Item Barang</Text>
            {isEditMultiSelect && editingItems.length > 0 && (
              <Text style={[styles.selectedCountText, { color: primaryColor }]}>{editingItems.length} dipilih</Text>
            )}
          </View>

          {items.length > 0 && (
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
                    pointerEvents="box-none"
                  >
                    <TouchableOpacity
                      style={styles.itemContent}
                      onPress={() => handleItemPress(index)}
                      onLongPress={() => handleItemLongPress(index)}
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
                      </View>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => removeItem(index)}
                      style={styles.deleteBtn}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Ionicons name="close-circle" size={20} color={textSubduedColor} />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          )}

          {isEditMultiSelect && editingItems.length > 0 && (
            <View style={styles.editButtonContainer}>
              <TouchableOpacity style={[styles.cancelEditButton, { backgroundColor: draftButtonBg }]} onPress={handleCancelEditMultiSelect}>
                <Text style={[styles.cancelEditButtonText, { color: textSubduedColor }]}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.confirmEditButton, { backgroundColor: primaryColor }]} onPress={handleConfirmEditSelection}>
                <Text style={styles.confirmEditButtonText}>Edit</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity style={[styles.addItemButton, { borderColor: primaryColor }]} onPress={addItem} disabled={isSubmitting || isSavingDraft}>
            <Ionicons name="add-circle-outline" size={24} color={primaryColor} />
            <Text style={[styles.addItemText, { color: primaryColor }]}>Tambah Barang</Text>
          </TouchableOpacity>
          {errors.items && <Text style={styles.errorText}>{errors.items}</Text>}
        </View>
      </ScrollView>

      <BarangSheet
        visible={showBarangSheet}
        onClose={() => setShowBarangSheet(false)}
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
        barangList={editingItems.map(idx => {
          const item = items[idx];
          if (!item) return null;
          return {
            ...item,
            id: item.barang_id,
            nama: item.barang_nama,
            harga: item.harga,
            initialJumlah: Number(item.jumlah)
          };
        }).filter(Boolean)}
        onConfirm={handleEditConfirm}
      />

      {items.length > 0 && (
        <View style={[styles.totalBar, { backgroundColor: primaryColor }]}>
          <Text style={styles.totalLabel}>Total Estimasi</Text>
          <Text style={styles.totalValue}>Rp {calculateTotal().toLocaleString('id-ID')}</Text>
        </View>
      )}

      <View style={[styles.buttonContainer, { backgroundColor: surfaceColor, borderTopColor: borderColor }]}>
        <TouchableOpacity
          style={[styles.draftButton, { backgroundColor: draftButtonBg, borderColor: draftButtonBg }, isSavingDraft && styles.buttonDisabled]}
          onPress={() => handleSubmit(true)}
          disabled={isSavingDraft || isSubmitting || items.length === 0}
        >
          <Ionicons name="save-outline" size={20} color={textSubduedColor} />
          <Text style={[styles.draftButtonText, { color: textSubduedColor }]}>{isSavingDraft ? 'Menyimpan...' : 'Simpan Draft'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: primaryColor }, isSubmitting && styles.buttonDisabled]}
          onPress={() => handleSubmit(false)}
          disabled={isSubmitting || isSavingDraft}
        >
          <Ionicons name="send" size={20} color="#FFF" />
          <Text style={styles.saveButtonText}>{isSubmitting ? 'Memproses...' : 'Proses'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContainer: { flex: 1, paddingHorizontal: 20 },
  formContainer: { paddingVertical: 20 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  datePickerContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 8, minHeight: 50 },
  datePickerContainerDisabled: {},
  dateIcon: { marginLeft: 12, marginRight: 8 },
  errorText: { fontSize: 12, color: '#f44336', marginTop: 4, marginLeft: 4 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '600' },
  selectedCountText: { fontSize: 13, fontWeight: '600' },
  itemsContainer: { borderRadius: 12, marginBottom: 16, borderWidth: 1 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 12, borderBottomWidth: 1 },
  itemRowLast: { borderBottomWidth: 0 },
  itemRowSelected: {},
  itemContent: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  itemCheckmark: { marginRight: 8 },
  itemLeft: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  itemDetails: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  itemQty: { fontSize: 13, fontWeight: '500' },
  itemUnitPrice: { fontSize: 13, fontWeight: '500' },
  itemRight: { flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: 'auto' },
  itemPrice: { fontSize: 14, fontWeight: '600' },
  deleteBtn: { padding: 2, marginLeft: 4 },
  addItemButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderWidth: 1, borderRadius: 8, borderStyle: 'dashed' },
  addItemText: { fontSize: 14, fontWeight: '600', marginLeft: 8 },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    paddingBottom: 30
  },
  draftButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  draftButtonText: {
    fontSize: 16,
    fontWeight: '600'
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12
  },
  buttonDisabled: { opacity: 0.6 },
  saveButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  totalBar: { paddingHorizontal: 20, paddingVertical: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 16, fontWeight: '600', color: '#FFFFFF' },
  totalValue: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' },
  editButtonContainer: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  cancelEditButton: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  cancelEditButtonText: { fontSize: 14, fontWeight: '600' },
  confirmEditButton: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  confirmEditButtonText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
});
