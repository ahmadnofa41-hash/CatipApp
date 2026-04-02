import React, { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  TextInput,
  Platform,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { apiService } from '../../services/api';
import AdminHeader from '../../components/AdminHeader';
import { Text } from '../../components/Text';
import { SkeletonListItem } from '../../components/SkeletonLoader';

export default function PilihPemasokScreen() {
  const { token } = useAuth();
  const [pemasokList, setPemasokList] = useState<any[]>([]);
  const [filteredList, setFilteredList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadPemasok();
  }, []);

  useEffect(() => {
    filterPemasok();
  }, [searchQuery, pemasokList]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPemasok();
    setRefreshing(false);
  };

  const loadPemasok = async () => {
    try {
      setLoading(true);
      const data = await apiService.getAllPemasok(token!);
      const aktif = data.filter((p: any) => p.status === 'aktif');
      setPemasokList(aktif);
      setFilteredList(aktif);
    } catch (error) {
      console.error('Error loading pemasok:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterPemasok = () => {
    if (!searchQuery.trim()) {
      setFilteredList(pemasokList);
      return;
    }
    const filtered = pemasokList.filter(p =>
      p.nama?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.no_telpon?.includes(searchQuery)
    );
    setFilteredList(filtered);
  };

  const handleSelect = (pemasok: any) => {
    if (global.onPemasokSelected) {
      global.onPemasokSelected(pemasok);
    }
    router.back();
  };

  const renderItem = ({ item }) => (
    <View style={styles.cardContainer}>
      <TouchableOpacity
        style={styles.cardContent}
        onPress={() => handleSelect(item)}
        activeOpacity={0.6}
      >
        <View style={styles.cardHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.nama.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.headerMain}>
            <Text style={styles.pemasokName} numberOfLines={1}>{item.nama}</Text>
            <View style={styles.phoneRow}>
              <Ionicons name="call" size={12} color="#3B82F6" />
              <Text style={styles.pemasokPhone}>{item.no_telpon}</Text>
            </View>
          </View>
          <View style={styles.statusTag}>
            <Text style={styles.statusTagText}>AKTIF</Text>
          </View>
        </View>

        <View style={styles.addressBox}>
          <Ionicons name="location" size={14} color="#64748B" />
          <Text style={styles.addressText} numberOfLines={2}>
            {item.alamat || 'Alamat belum diatur'}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <AdminHeader
        title="Pilih Agen/Pemasok"
        showBackButton={true}
        onBackPress={() => router.back()}
        borderBottom={true}
      />

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari Pemasok"
          placeholderTextColor="#666"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {loading ? (
        <View>
          {[1, 2, 3, 4, 5].map((i) => <SkeletonListItem key={i} />)}
        </View>
      ) : (
        <FlatList
          data={filteredList}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="cube-outline" size={40} color="#BFDBFE" />
              </View>
              <Text style={styles.emptyTitle}>Tidak ada data</Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery ? 'Sesuaikan kata kunci pencarian Anda' : 'Belum ada pemasok aktif'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 13,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#333',
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 40,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    flexShrink: 0,
  },
  avatarText: {
    color: '#2563EB',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerMain: {
    flex: 1,
  },
  pemasokName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 2,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pemasokPhone: {
    fontSize: 13,
    color: '#64748B',
    marginLeft: 4,
    fontWeight: '500',
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
  },
  statusTagText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#1D4ED8',
  },
  addressBox: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    alignItems: 'flex-start',
  },
  addressText: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 6,
    lineHeight: 18,
    flex: 1,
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
