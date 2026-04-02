import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Modal, Animated, Dimensions, TouchableWithoutFeedback, FlatList, PanResponder, Image, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';
import { getImageUrl } from '../services/api';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const SNAP_TOP = 80;
const SNAP_MIDDLE = SCREEN_HEIGHT * 0.6;

interface BarangSheetProps {
  visible: boolean;
  onClose: () => void;
  barangList: any[];
  onSelect: (barang: any) => void;
  title?: string;
  selectedBarangIds?: number[];
}

export default function BarangSheet({ visible, onClose, barangList, onSelect, title, selectedBarangIds = [] }: BarangSheetProps) {
  const sheetY = useRef(new Animated.Value(SNAP_MIDDLE)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const [isAtTop, setIsAtTop] = useState(true);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isMultiSelect, setIsMultiSelect] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredBarang, setFilteredBarang] = useState(barangList);

  useEffect(() => {
    if (visible) {
      setSelectedIds([]);
      setIsMultiSelect(false);
      setSearchQuery('');
      setFilteredBarang(barangList);
      Animated.parallel([
        Animated.timing(sheetY, {
          toValue: SNAP_TOP,
          duration: 400,
          useNativeDriver: false,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(sheetY, {
          toValue: SCREEN_HEIGHT,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredBarang(barangList);
      return;
    }
    const filtered = barangList.filter(barang =>
      barang.nama?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredBarang(filtered);
  }, [searchQuery, barangList]);

  const handlePress = (barang: any) => {
    // Cek apakah barang sudah dipilih di items
    if (selectedBarangIds.includes(barang.id_barang)) {
      return; // Tidak bisa pilih lagi
    }

    if (isMultiSelect) {
      // Mode multi-select: toggle selection
      if (selectedIds.includes(barang.id_barang)) {
        setSelectedIds(selectedIds.filter(id => id !== barang.id_barang));
      } else {
        setSelectedIds([...selectedIds, barang.id_barang]);
      }
    } else {
      // Mode single: langsung pilih dan tutup
      onSelect(barang);
      onClose();
    }
  };

  const handleLongPress = (barang: any) => {
    // Aktifkan mode multi-select
    setIsMultiSelect(true);
    setSelectedIds([barang.id_barang]);
  };

  const handleDone = () => {
    // Kirim semua barang yang dipilih
    selectedIds.forEach(id => {
      const barang = barangList.find(b => b.id_barang === id);
      if (barang) onSelect(barang);
    });
    onClose();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => isAtTop,
      onMoveShouldSetPanResponder: (_, g) => isAtTop && g.dy !== 0,
      onPanResponderMove: (_, g) => {
        if (g.moveY > SNAP_TOP) sheetY.setValue(g.moveY);
      },
      onPanResponderRelease: (_, g) => {
        if (g.moveY < SCREEN_HEIGHT * 0.4 || g.vy < -0.5) {
          Animated.timing(sheetY, { toValue: SNAP_TOP, duration: 300, useNativeDriver: false }).start();
        } else if (g.moveY > SCREEN_HEIGHT * 0.7 || g.vy > 0.5) {
          onClose();
        } else {
          Animated.timing(sheetY, { toValue: SNAP_MIDDLE, duration: 300, useNativeDriver: false }).start();
        }
      },
    })
  ).current;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.overlayTouchable} />
        </TouchableWithoutFeedback>

        <Animated.View style={[styles.sheet, { top: sheetY }]}>
          <View {...panResponder.panHandlers} style={styles.handleArea}>
            <View style={styles.handleBar} />
          </View>

          {title && (
            <View style={styles.titleContainer}>
              <Text style={styles.title}>{title}</Text>
              {isMultiSelect && (
                <Text style={styles.subtitle}>{selectedIds.length} dipilih</Text>
              )}
            </View>
          )}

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

          <FlatList
            data={filteredBarang}
            keyExtractor={(item) => item.id_barang.toString()}
            numColumns={2}
            onScroll={(e) => setIsAtTop(e.nativeEvent.contentOffset.y <= 0)}
            renderItem={({ item, index }) => {
              const isSelected = selectedIds.includes(item.id_barang);
              const isAlreadyPicked = selectedBarangIds.includes(item.id_barang);
              return (
                <TouchableOpacity 
                  style={[
                    styles.productCard,
                    isSelected && styles.productCardSelected,
                    isAlreadyPicked && styles.productCardDisabled
                  ]} 
                  onPress={() => handlePress(item)}
                  onLongPress={() => handleLongPress(item)}
                  activeOpacity={isAlreadyPicked ? 1 : 0.8}
                  disabled={isAlreadyPicked}
                >
                  <View style={styles.imageContainer}>
                    {item.foto ? (
                      <Image source={{ uri: getImageUrl(item.foto) }} style={[styles.productImage, isAlreadyPicked && styles.imageDisabled]} />
                    ) : (
                      <View style={[styles.placeholderImage, isAlreadyPicked && styles.imageDisabled]}>
                        <Ionicons name="cube-outline" size={40} color="#ccc" />
                      </View>
                    )}
                    
                    {isSelected && (
                      <View style={styles.checkmarkOverlay}>
                        <Ionicons name="checkmark-circle" size={32} color="#2196F3" />
                      </View>
                    )}

                    {isAlreadyPicked && (
                      <View style={styles.disabledOverlay}>
                        <Ionicons name="checkmark-done-circle" size={32} color="#4CAF50" />
                      </View>
                    )}
                  </View>
                  
                  <View style={styles.productInfo}>
                    <Text style={[styles.productName, isAlreadyPicked && styles.textDisabled]} numberOfLines={2}>{item.nama}</Text>
                    <Text style={[styles.productPrice, isAlreadyPicked && styles.textDisabled]}>Rp {Number(item.harga).toLocaleString('id-ID')}</Text>
                    <View style={[styles.stockBadge, isAlreadyPicked && styles.badgeDisabled]}>
                      <Text style={[styles.stockText, isAlreadyPicked && styles.textDisabled]}>{isAlreadyPicked ? 'Terpilih' : `Stok: ${item.stok}`}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            }}
            columnWrapperStyle={styles.row}
            contentContainerStyle={{ paddingBottom: selectedIds.length > 0 ? 100 : 20, paddingHorizontal: 16, paddingTop: 0 }}
          />

          {isMultiSelect && selectedIds.length > 0 && (
            <View style={styles.footer}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => {
                  setIsMultiSelect(false);
                  setSelectedIds([]);
                }}
              >
                <Text style={styles.cancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmButton} onPress={handleDone}>
                <Text style={styles.confirmText}>Selesai ({selectedIds.length})</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.6)', justifyContent: 'flex-end' },
  overlayTouchable: { ...StyleSheet.absoluteFillObject },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'white', borderTopLeftRadius: 30, borderTopRightRadius: 30, elevation: 25, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 20 },
  handleArea: { height: 35, justifyContent: 'center', alignItems: 'center' },
  handleBar: { width: 45, height: 5, backgroundColor: '#E2E8F0', borderRadius: 10 },
  titleContainer: { paddingVertical: 20, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  title: { fontSize: 13, color: '#64748B', textAlign: 'center', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  subtitle: { fontSize: 12, color: '#2196F3', textAlign: 'center', fontWeight: '600', marginTop: 4 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', marginHorizontal: 16, marginTop: 12, marginBottom: 12, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: '#F0F0F0' },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 16, color: '#333' },
  row: { justifyContent: 'space-between', gap: 8 },
  productCard: { backgroundColor: 'white', borderRadius: 8, marginBottom: 10, width: '47%', borderWidth: 1, borderColor: '#F0F0F0', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  productCardSelected: { backgroundColor: '#E3F2FD', borderColor: '#2196F3', borderWidth: 2 },
  productCardDisabled: { backgroundColor: '#F5F5F5', borderColor: '#E0E0E0', opacity: 0.6 },
  imageContainer: { position: 'relative', width: '100%', height: 120, borderTopLeftRadius: 8, borderTopRightRadius: 8, overflow: 'hidden' },
  productImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  imageDisabled: { opacity: 0.5 },
  placeholderImage: { width: '100%', height: '100%', backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' },
  checkmarkOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(33, 150, 243, 0.3)', justifyContent: 'center', alignItems: 'center' },
  disabledOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(76, 175, 80, 0.2)', justifyContent: 'center', alignItems: 'center' },
  productInfo: { padding: 8 },
  productName: { fontSize: 11, color: '#333', marginBottom: 3, fontWeight: '500' },
  productPrice: { fontSize: 12, color: '#FF5722', fontWeight: '600', marginBottom: 3 },
  textDisabled: { color: '#999' },
  stockBadge: { alignSelf: 'flex-start', backgroundColor: '#E8F5E8', paddingHorizontal: 4, paddingVertical: 1, borderRadius: 3 },
  badgeDisabled: { backgroundColor: '#E0E0E0' },
  stockText: { fontSize: 9, color: '#4CAF50' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', padding: 16, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#F1F5F9', gap: 12 },
  cancelButton: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center' },
  cancelText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  confirmButton: { flex: 2, paddingVertical: 12, borderRadius: 12, backgroundColor: '#2196F3', alignItems: 'center' },
  confirmText: { fontSize: 14, fontWeight: '600', color: '#FFF' },
});
