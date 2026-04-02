import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  FlatList,
  StyleSheet,
  StatusBar,
  Platform,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useAlert } from '../../contexts/AlertContext';
import { useTheme } from '../../contexts/ThemeContext';
import { apiService } from '../../services/api';
import { useThemeColor } from '../../hooks/use-theme-color';
import ActionSheet from '../../components/ActionSheet';
import AdminHeader from '../../components/AdminHeader';
import LoadingContent from '../../components/LoadingContent';
import { SkeletonAdminCard } from '../../components/SkeletonLoader';
import EmptyState from '../../components/EmptyState';

export default function PemasokScreen() {
  const [pemasokList, setPemasokList] = useState([]);
  const [filteredPemasok, setFilteredPemasok] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedPemasok, setSelectedPemasok] = useState(null);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const { token } = useAuth();
  const { showAlert } = useAlert();
  const { isDark } = useTheme();

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#94A3B8', dark: '#64748B' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#1E88E5', dark: '#3B82F6' }, 'tint');

  useEffect(() => { loadPemasok(); }, []);

  useFocusEffect(
    React.useCallback(() => {
      if (token) loadPemasok();
    }, [token])
  );

  useEffect(() => { filterPemasok(); }, [searchQuery, pemasokList]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPemasok();
    setRefreshing(false);
  };

  const loadPemasok = async () => {
    if (!token) return;
    try {
      setIsLoading(true);
      const data = await apiService.getAllPemasok(token);
      setPemasokList(data);
    } catch (error) {
      showAlert({ title: 'Error', message: 'Gagal memuat data pemasok', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const filterPemasok = () => {
    if (!searchQuery.trim()) {
      setFilteredPemasok(pemasokList);
      return;
    }
    const filtered = pemasokList.filter(pemasok =>
      pemasok.nama?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pemasok.no_telpon?.includes(searchQuery)
    );
    setFilteredPemasok(filtered);
  };

  const handleDelete = (pemasok) => {
    showAlert({
      title: 'Hapus Pemasok',
      message: `Anda yakin ingin menghapus ${pemasok.nama}? Data yang dihapus tidak bisa dikembalikan.`,
      type: 'warning',
      buttons: [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.deletePemasok(token, pemasok.id_penitip);
              showAlert({ title: 'Sukses', message: 'Pemasok berhasil dihapus', type: 'success' });
              loadPemasok();
            } catch (error) {
              showAlert({ title: 'Error', message: error.message || 'Gagal menghapus pemasok', type: 'error' });
            }
          }
        }
      ]
    });
  };

  const handleMenuPress = (pemasok) => {
    setSelectedPemasok(pemasok);
    setShowActionSheet(true);
  };

  const renderPemasokItem = ({ item }) => {
    const formatDate = (dateString) => {
      if (!dateString) return "-";
      return new Date(dateString).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    };

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: surfaceColor, borderColor }]}
        onPress={() => router.push(`/admin/pemasok-detail?pemasokId=${item.id_user || item.id_penitip}`)}
        activeOpacity={0.9}
      >
        {/* Header: Name & Status */}
        <View style={styles.cardHeader}>
          <Text style={[styles.cardDate, { color: textColor }]}>{formatDate(new Date())}</Text>
          <View style={[styles.statusBadge, { backgroundColor: item.status === 'aktif' ? '#4CAF50' + '15' : '#F44336' + '15' }]}>
            <View style={[styles.statusDot, { backgroundColor: item.status === 'aktif' ? '#4CAF50' : '#F44336' }]} />
            <Text style={[styles.statusText, { color: item.status === 'aktif' ? '#4CAF50' : '#F44336' }]}>
              {item.status?.toUpperCase() || 'AKTIF'}
            </Text>
          </View>
        </View>

        {/* Name Section */}
        <View style={styles.storeSection}>
          <View style={styles.storeRow}>
            <Ionicons name="person" size={16} color={primaryColor} />
            <Text style={[styles.storeName, { color: textColor }]}>{item.nama || 'Nama tidak tersedia'}</Text>
          </View>
        </View>

        {/* Contact & Birth Info */}
        <View style={styles.cardInfo}>
          <View style={[styles.infoLabel, { backgroundColor: surfaceSubduedColor }]}>
            <Ionicons name="call-outline" size={12} color={textSubduedColor} />
            <Text style={[styles.infoValue, { color: textSubduedColor }]}>{item.no_telpon || '-'}</Text>
          </View>
          <View style={[styles.infoLabel, { backgroundColor: surfaceSubduedColor }]}>
            <Ionicons name="calendar-outline" size={12} color={textSubduedColor} />
            <Text style={[styles.infoValue, { color: textSubduedColor }]}>Lahir: {formatDate(item.tgl_lahir)}</Text>
          </View>
        </View>

        {/* Address Section */}
        <View style={[styles.cardBody, { borderColor }]}>
          <View style={styles.addressRow}>
            <Ionicons name="location" size={14} color={textSubduedColor} />
            <Text style={[styles.addressText, { color: textSubduedColor }]} numberOfLines={1}>
              {item.alamat || 'Alamat belum diatur'}
            </Text>
          </View>
        </View>

        {/* Footer: Gender Info */}
        <View style={styles.cardFooter}>
          <View style={styles.genderContainer}>
            <Ionicons
              name={item.jenis_kelamin === 'laki_laki' ? 'man' : 'woman'}
              size={20}
              color={item.jenis_kelamin === 'laki_laki' ? primaryColor : '#E91E63'}
            />
            <Text style={[styles.genderText, { color: textSubduedColor }]}>
              {item.jenis_kelamin === 'laki_laki' ? 'Laki-laki' : 'Perempuan'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.moreButton}
            onPress={() => handleMenuPress(item)}
          >
            <Ionicons name="ellipsis-vertical" size={16} color={primaryColor} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={backgroundColor} translucent={false} />
      <AdminHeader
        title="Pemasok"
        rightIcon="add-circle-outline"
        rightRoute="/admin/add-pemasok"
        borderBottom={true}
      />

      <View style={[styles.filterContainer, { backgroundColor }]}>
        <View style={[styles.searchContainer, { backgroundColor: surfaceColor, borderColor }, isSearchFocused && { borderColor: primaryColor }]}>
          <Ionicons name="search" size={20} color={textSubduedColor} />
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            placeholder="Cari Pemasok"
            placeholderTextColor={textSubduedColor}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
          />
        </View>
      </View>

      {isLoading ? (
        <View style={styles.listContent}>
          {[1, 2, 3, 4, 5].map((i) => <SkeletonAdminCard key={i} />)}
        </View>
      ) : (
        <FlatList
          data={filteredPemasok}
          renderItem={renderPemasokItem}
          keyExtractor={(item) => item.id_penitip.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <EmptyState
              icon="person-outline"
              title={searchQuery ? 'Pemasok tidak ditemukan' : 'Belum ada pemasok'}
              subtitle={searchQuery ? 'Sesuaikan kata kunci pencarian Anda' : 'Mulai tambahkan pemasok baru'}
            />
          }
        />
      )}

      <ActionSheet
        visible={showActionSheet}
        onClose={() => setShowActionSheet(false)}
        options={[
          {
            title: 'Edit',
            icon: 'pencil',
            onPress: () => {
              setShowActionSheet(false);
              router.push(`/admin/edit-pemasok?pemasokId=${selectedPemasok.id_user || selectedPemasok.id_penitip}`);
            }
          },
          {
            title: 'Delete',
            icon: 'trash',
            destructive: true,
            onPress: () => {
              setShowActionSheet(false);
              handleDelete(selectedPemasok);
            }
          }
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterContainer: {
    paddingBottom: 0,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 13,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 40,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardDate: {
    fontSize: 13,
    fontWeight: '700',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  storeSection: {
    marginBottom: 12,
  },
  storeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  storeName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  cardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  infoLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  infoValue: {
    fontSize: 11,
    fontWeight: '500',
  },
  cardBody: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 12,
    marginBottom: 12,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  addressText: {
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalPriceLabel: {
    fontSize: 11,
    color: '#94A3B8',
    marginBottom: 2,
  },
  totalPriceValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E88E5',
  },
  moreButton: {
    padding: 4,
  },
  genderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  genderText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});