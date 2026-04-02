import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, TextInput, StyleSheet, ScrollView, Image, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getImageUrl } from '../services/api';

interface BarangInputModalProps {
  visible: boolean;
  onClose: () => void;
  barangList: any[];
  onConfirm: (items: Array<{barang: any, jumlah: number}>) => void;
}

export default function BarangInputModal({ visible, onClose, barangList, onConfirm }: BarangInputModalProps) {
  const [quantities, setQuantities] = useState<{[key: number]: string}>({});

  useEffect(() => {
    if (visible && barangList.length > 0) {
      const initial = {};
      barangList.forEach(b => {
        // Gunakan initialJumlah jika ada (untuk mode edit), atau kosong (untuk mode tambah)
        initial[b.id_barang || b.id] = b.initialJumlah ? b.initialJumlah.toString() : '';
      });
      setQuantities(initial);
    }
  }, [visible, barangList]);

  const updateQty = (barangId: number, value: string) => {
    setQuantities(prev => ({ ...prev, [barangId]: value }));
  };

  const increment = (barangId: number) => {
    const current = Number(quantities[barangId]) || 0;
    updateQty(barangId, (current + 1).toString());
  };

  const decrement = (barangId: number) => {
    const current = Number(quantities[barangId]) || 0;
    if (current > 0) updateQty(barangId, (current - 1).toString());
  };

  const handleConfirm = () => {
    const items = barangList
      .map(barang => ({
        barang,
        jumlah: Number(quantities[barang.id_barang || barang.id]) || 0
      }))
      .filter(item => item.jumlah > 0);
    
    if (items.length > 0) {
      onConfirm(items);
      setQuantities({});
    }
  };

  const hasValidQty = Object.values(quantities).some(q => Number(q) > 0);

  if (!barangList || barangList.length === 0) return null;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Tentukan Jumlah</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {barangList.map((barang) => {
              const barangId = barang.id_barang || barang.id;
              return (
              <View key={barangId} style={styles.itemRow}>
                <View style={styles.itemLeft}>
                  {barang.foto ? (
                    <Image source={{ uri: getImageUrl(barang.foto) }} style={styles.image} />
                  ) : (
                    <View style={[styles.image, styles.imagePlaceholder]}>
                      <Ionicons name="image-outline" size={24} color="#CBD5E1" />
                    </View>
                  )}
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName} numberOfLines={1}>{barang.nama}</Text>
                    <Text style={styles.itemStock}>Stok: {barang.stok}</Text>
                  </View>
                </View>
                <View style={styles.qtyControl}>
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => decrement(barangId)}>
                    <Ionicons name="remove" size={18} color="#2196F3" />
                  </TouchableOpacity>
                  <TextInput
                    style={styles.qtyInput}
                    value={quantities[barangId]}
                    onChangeText={(val) => updateQty(barangId, val)}
                    placeholder="0"
                    keyboardType="numeric"
                    textAlign="center"
                  />
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => increment(barangId)}>
                    <Ionicons name="add" size={18} color="#2196F3" />
                  </TouchableOpacity>
                </View>
              </View>
              );
            })}
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity 
              style={[styles.confirmButton, !hasValidQty && styles.confirmButtonDisabled]} 
              onPress={handleConfirm}
              disabled={!hasValidQty}
            >
              <Text style={styles.confirmText}>
                {barangList[0]?.initialJumlah ? 'Simpan Perubahan' : 'Tambahkan'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.7)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '80%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  title: { fontSize: 18, fontWeight: '700', color: '#1E293B' },
  closeBtn: { padding: 4 },
  scrollContent: { maxHeight: 400, paddingHorizontal: 16, paddingVertical: 12 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
  itemLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 },
  image: { width: 50, height: 50, borderRadius: 8, backgroundColor: '#F1F5F9' },
  imagePlaceholder: { justifyContent: 'center', alignItems: 'center' },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: '600', color: '#1E293B', marginBottom: 2 },
  itemStock: { fontSize: 12, color: '#64748B' },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: { width: 36, height: 36, borderRadius: 8, backgroundColor: '#E3F2FD', justifyContent: 'center', alignItems: 'center' },
  qtyInput: { 
    width: 60, 
    height: 36, 
    borderWidth: 1, 
    borderColor: '#E2E8F0', 
    borderRadius: 8, 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#1E293B', 
    paddingHorizontal: 8,
    paddingVertical: Platform.OS === 'ios' ? 8 : 6,
    textAlignVertical: 'center'
  },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  confirmButton: { backgroundColor: '#2196F3', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  confirmButtonDisabled: { opacity: 0.5 },
  confirmText: { fontSize: 16, fontWeight: '600', color: '#FFF' },
});
