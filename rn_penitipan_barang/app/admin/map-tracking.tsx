import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  Animated,
  PanResponder,
  Platform,
  FlatList,
  StatusBar,
  ActivityIndicator,
  useColorScheme,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import { apiService } from "../../services/api";
import { MapView, Marker } from "../../components/MapViewWrapper";
import AnimatedMarker from "../../components/AnimatedMarker";
import { useTheme } from "../../contexts/ThemeContext";
import { useThemeColor } from "../../hooks/use-theme-color";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export default function MapTracking() {
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const { isDark } = useTheme();
  const mapRef = useRef(null);

  const SNAP_TOP = insets.top + 100;
  const SNAP_MIDDLE = SCREEN_HEIGHT * 0.5;
  const SNAP_BOTTOM = SCREEN_HEIGHT - 130;
  const sheetY = useRef(new Animated.Value(SNAP_MIDDLE)).current;
  const [activeTab, setActiveTab] = useState("pemasok");
  const [pemasokList, setPemasokList] = useState([]);
  const [pelangganList, setPelangganList] = useState([]);
  const [tokoList, setTokoList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({}, 'surfaceSubdued');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const successColor = '#10B981';
  const warningColor = '#FF9800';
  const glassStatsColor = useThemeColor({ light: 'rgba(255,255,255,0.95)', dark: 'rgba(30, 41, 59, 0.9)' }, 'surface');

  const markerRefs = useRef({});
  const refreshInterval = useRef(null);

  useEffect(() => {
    if (token) {
      loadData();
      // Auto refresh setiap 3 detik untuk update lokasi realtime (pemasok & pelanggan)
      refreshInterval.current = setInterval(() => {
        loadData();
      }, 3000);
    }
    return () => {
      if (refreshInterval.current) {
        clearInterval(refreshInterval.current);
      }
    };
  }, [token]);

  const loadData = async () => {
    try {
      const [pemasok, pelanggan] = await Promise.all([
        apiService.getAllPemasok(token),
        apiService.getAllPelanggan(token),
      ]);

      console.log('📊 Map Data Loaded:');
      console.log('Pemasok:', pemasok?.length || 0);
      console.log('Pelanggan Total:', pelanggan?.length || 0);

      setPemasokList(pemasok || []);

      // Semua pelanggan ditampilkan di tab pelanggan
      // Hanya yang punya nama_toko yang valid ditampilkan di tab toko
      const allPelanggan = pelanggan || [];
      const tokoOnly = allPelanggan.filter(p => p.nama_toko && p.nama_toko !== '-' && p.nama_toko.trim() !== '');

      console.log('Pelanggan (semua):', allPelanggan.length);
      console.log('Toko (filtered):', tokoOnly.length);

      setPelangganList(allPelanggan);
      setTokoList(tokoOnly);
    } catch (error) {
      console.error("Error loading map data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const zoomToLocation = (lat, lng, markerId) => {
    mapRef.current?.animateToRegion({
      latitude: parseFloat(lat),
      longitude: parseFloat(lng),
      latitudeDelta: 0.005,
      longitudeDelta: 0.005,
    }, 1000);
    Animated.spring(sheetY, { toValue: SNAP_BOTTOM, useNativeDriver: false }).start();

    setTimeout(() => {
      console.log('🎯 Trying to show callout for marker:', markerId);
      console.log('📍 Available marker refs:', Object.keys(markerRefs.current));
      markerRefs.current[markerId]?.showCallout();
    }, 1200);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => isAtTop,
      onMoveShouldSetPanResponder: (_, g) => isAtTop && Math.abs(g.dy) > 5,
      onPanResponderMove: (_, g) => {
        const newY = g.moveY;
        if (newY > SNAP_TOP) {
          sheetY.setValue(newY);
        }
      },
      onPanResponderRelease: (_, g) => {
        if (g.moveY < SCREEN_HEIGHT * 0.35 || g.vy < -0.5) {
          Animated.spring(sheetY, { toValue: SNAP_TOP, useNativeDriver: false }).start();
        } else if (g.moveY > SCREEN_HEIGHT * 0.7 || g.vy > 0.5) {
          Animated.spring(sheetY, { toValue: SNAP_BOTTOM, useNativeDriver: false }).start();
        } else {
          Animated.spring(sheetY, { toValue: SNAP_MIDDLE, useNativeDriver: false }).start();
        }
      },
    })
  ).current;

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} translucent backgroundColor="transparent" />

      <MapView
        ref={mapRef}
        style={styles.mapArea}
        initialRegion={{
          latitude: -6.917,
          longitude: 107.617,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        }}
        showsUserLocation={true}
        showsMyLocationButton={false}
        showsCompass={false}
        userInterfaceStyle={isDark ? 'dark' : 'light'}
      >
        {pemasokList.map((item, index) => {
          const baseId = item.id_penitip || item.id || index;
          const markerId = `pemasok-${baseId}`;
          return item.latitude ? (
            <AnimatedMarker
              key={markerId}
              coordinate={{ latitude: parseFloat(item.latitude), longitude: parseFloat(item.longitude) }}
              title={item.nama}
              description={(item.alamat || '').substring(0, 30) + '...'}
              anchor={{ x: 0.5, y: 0.5 }}
              calloutAnchor={{ x: 0.35, y: 0 }}
              onRef={(ref) => {
                console.log('📍 Registering pemasok marker ref:', markerId);
                markerRefs.current[markerId] = ref;
              }}
            >
              <View style={{ backgroundColor: primaryColor, padding: 8, borderRadius: 20, borderWidth: 2, borderColor: surfaceColor }}>
                <Ionicons name="business" size={20} color="white" />
              </View>
            </AnimatedMarker>
          ) : null;
        })}
        {pelangganList.map((item, index) => {
          const baseId = item.id_pelanggan || item.id || index;
          const markerId = `pelanggan-${baseId}`;
          return item.latitude ? (
            <AnimatedMarker
              key={markerId}
              coordinate={{ latitude: parseFloat(item.latitude), longitude: parseFloat(item.longitude) }}
              title={item.nama}
              description={(item.alamat || '').substring(0, 30) + '...'}
              anchor={{ x: 0.5, y: 0.5 }}
              calloutAnchor={{ x: 0.35, y: 0 }}
              onRef={(ref) => {
                console.log('📍 Registering pelanggan marker ref:', markerId);
                markerRefs.current[markerId] = ref;
              }}
            >
              <View style={{ backgroundColor: successColor, padding: 8, borderRadius: 20, borderWidth: 2, borderColor: surfaceColor }}>
                <Ionicons name="person" size={20} color="white" />
              </View>
            </AnimatedMarker>
          ) : null;
        })}
        {tokoList.map((item, index) => {
          const lat = item.toko_latitude || item.latitude;
          const lng = item.toko_longtitude || item.longitude;
          const baseId = item.id_pelanggan || item.id || index;
          const markerId = `toko-${baseId}`;
          return lat ? (
            <AnimatedMarker
              key={markerId}
              coordinate={{ latitude: parseFloat(lat), longitude: parseFloat(lng) }}
              title={item.nama_toko}
              description={(item.alamat_toko || '').substring(0, 30) + '...'}
              anchor={{ x: 0.5, y: 0.5 }}
              calloutAnchor={{ x: 0.35, y: 0 }}
              onRef={(ref) => {
                console.log('📍 Registering toko marker ref:', markerId);
                markerRefs.current[markerId] = ref;
              }}
            >
              <View style={{ backgroundColor: warningColor, padding: 8, borderRadius: 20, borderWidth: 2, borderColor: surfaceColor }}>
                <Ionicons name="storefront" size={20} color="white" />
              </View>
            </AnimatedMarker>
          ) : null;
        })}
      </MapView>

      <View style={[styles.headerOverlay, { paddingTop: Platform.OS === 'ios' ? insets.top + 5 : insets.top + 10 }]}>
        <TouchableOpacity style={[styles.backBtn, { backgroundColor: surfaceColor }]} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={primaryColor} />
        </TouchableOpacity>

        <View style={[styles.glassStats, { backgroundColor: glassStatsColor }]}>
          <View style={styles.statBox}>
            <Text style={[styles.statNum, { color: textColor }]}>{pemasokList.length}</Text>
            <Text style={[styles.statLabel, { color: textSubduedColor }]}>Pemasok</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: borderColor }]} />
          <View style={styles.statBox}>
            <Text style={[styles.statNum, { color: textColor }]}>{pelangganList.length}</Text>
            <Text style={[styles.statLabel, { color: textSubduedColor }]}>Pelanggan</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: borderColor }]} />
          <View style={styles.statBox}>
            <Text style={[styles.statNum, { color: textColor }]}>{tokoList.length}</Text>
            <Text style={[styles.statLabel, { color: textSubduedColor }]}>Toko</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.refreshBtn, { backgroundColor: surfaceColor }]} 
          onPress={handleRefresh}
          disabled={refreshing}
        >
          <Ionicons 
            name="refresh" 
            size={20} 
            color={refreshing ? textSubduedColor : primaryColor} 
          />
        </TouchableOpacity>
      </View>

      <Animated.View style={[styles.sheet, {
        top: sheetY,
        height: SCREEN_HEIGHT,
        backgroundColor: surfaceColor
      }]}>
        <View {...panResponder.panHandlers} style={styles.handleArea}>
          <View style={[styles.handleBar, { backgroundColor: borderColor }]} />
        </View>

        <View style={styles.sheetContent}>
          <View style={[styles.tabContainer, { backgroundColor: surfaceSubduedColor }]}>
            <TouchableOpacity
              onPress={() => setActiveTab('pemasok')}
              style={[styles.tab, activeTab === 'pemasok' && { backgroundColor: primaryColor }]}
            >
              <Text style={[styles.tabTxt, { color: textSubduedColor }, activeTab === 'pemasok' && styles.activeTxt]}>Pemasok</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveTab('pelanggan')}
              style={[styles.tab, activeTab === 'pelanggan' && { backgroundColor: successColor }]}
            >
              <Text style={[styles.tabTxt, { color: textSubduedColor }, activeTab === 'pelanggan' && styles.activeTxt]}>Pelanggan</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveTab('toko')}
              style={[styles.tab, activeTab === 'toko' && { backgroundColor: warningColor }]}
            >
              <Text style={[styles.tabTxt, { color: textSubduedColor }, activeTab === 'toko' && styles.activeTxt]}>Toko</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={primaryColor} style={{ marginTop: 20 }} />
          ) : (
            <FlatList
              data={activeTab === 'pemasok' ? pemasokList : activeTab === 'pelanggan' ? pelangganList : tokoList}
              keyExtractor={(item, index) => {
                const baseId = item.id_penitip || item.id_pelanggan || item.id || index;
                return `${activeTab}-${baseId}-${index}`;
              }}
              onScroll={(e) => setIsAtTop(e.nativeEvent.contentOffset.y <= 0)}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  colors={[primaryColor]}
                  tintColor={primaryColor}
                />
              }
              renderItem={({ item }) => {
                // Untuk tab toko, gunakan data toko. Untuk pelanggan, cek apakah ada toko
                const displayName = activeTab === 'toko'
                  ? item.nama_toko
                  : (item.nama_toko && item.nama_toko !== '-' ? `${item.nama} (${item.nama_toko})` : item.nama);

                const displayAddress = activeTab === 'toko'
                  ? item.alamat_toko
                  : item.alamat;

                // Untuk toko, gunakan koordinat toko
                const lat = activeTab === 'toko' ? (item.toko_latitude || item.latitude) : item.latitude;
                const lng = activeTab === 'toko' ? (item.toko_longtitude || item.longitude) : item.longitude;

                const markerColor = activeTab === 'pemasok' ? '#2196F3' : activeTab === 'pelanggan' ? '#10B981' : '#FF9800';

                return (
                  <TouchableOpacity
                    style={[styles.card, { backgroundColor: surfaceColor, borderColor }]}
                    onPress={() => {
                      const baseId = item.id_penitip || item.id_pelanggan || item.id;
                      const markerId = `${activeTab}-${baseId || index}`;
                      console.log('🔍 Card clicked:', { activeTab, baseId, markerId, item: item.nama || item.nama_toko });
                      zoomToLocation(lat, lng, markerId);
                    }}
                  >
                    <View style={[styles.roleIndicator, { backgroundColor: markerColor }]} />
                    <View style={{ flex: 1, alignItems: 'flex-start' }}>
                      <Text style={[styles.cardTitle, { color: textColor }]}>{displayName}</Text>
                      <Text style={[styles.cardSub, { color: textSubduedColor }]} numberOfLines={1}>{displayAddress || 'Alamat tidak tersedia'}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={textSubduedColor} />
                  </TouchableOpacity>
                );
              }}
              contentContainerStyle={{ paddingBottom: 300 + insets.bottom }}
            />
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  mapArea: { flex: 1 },
  headerOverlay: {
    position: 'absolute', top: 0, left: 16, right: 16,
    flexDirection: 'row', alignItems: 'flex-start', zIndex: 10
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  glassStats: {
    flex: 1, marginLeft: 10, height: 40, borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center', paddingHorizontal: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  refreshBtn: {
    width: 40, height: 40, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
    marginLeft: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  statBox: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 14, fontWeight: '700' },
  statLabel: { fontSize: 9, fontWeight: '600', textTransform: 'uppercase' },
  divider: { width: 1, height: 24 },
  sheet: {
    position: 'absolute', left: 0, right: 0,
    borderTopLeftRadius: 30, borderTopRightRadius: 30,
    borderBottomWidth: 0,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
      },
      android: {
        elevation: 25,
      },
    }),
  },
  handleArea: { height: 30, justifyContent: 'center', alignItems: 'center' },
  handleBar: { width: 40, height: 5, borderRadius: 10 },
  sheetContent: { flex: 1, paddingHorizontal: 20, paddingTop: 10 },
  tabContainer: {
    flexDirection: 'row',
    borderRadius: 15, padding: 5, marginBottom: 15,
    height: Platform.OS === 'android' ? 58 : 48
  },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  activeTabBlue: { backgroundColor: '#2196F3' },
  activeTabGreen: { backgroundColor: '#10B981' },
  activeTabOrange: { backgroundColor: '#FF9800' },
  tabTxt: { fontSize: 13, fontWeight: '700' },
  activeTxt: { color: 'white' },
  card: {
    flexDirection: 'row', alignItems: 'center', padding: 16,
    borderRadius: 18, marginBottom: 12,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  roleIndicator: { width: 4, height: 25, borderRadius: 2, marginRight: 15 },
  cardTitle: { fontSize: 14, fontWeight: '700' },
  cardSub: { fontSize: 11, marginTop: 3 },
});
