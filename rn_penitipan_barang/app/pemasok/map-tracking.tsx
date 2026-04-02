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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useThemeColor } from "../../hooks/use-theme-color";
import { apiService } from "../../services/api";
import { MapView, Marker, Callout } from "../../components/MapViewWrapper";
import AnimatedMarker from "../../components/AnimatedMarker";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export default function MapTracking() {
  const insets = useSafeAreaInsets();
  const { token, user } = useAuth();
  const { isDark } = useTheme();
  const mapRef = useRef(null);
  
  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const cardBg = useThemeColor({ light: '#FFFFFF', dark: '#1E293B' }, 'surface');
  const successColor = useThemeColor({}, 'success');
  const tabContainerBg = useThemeColor({ light: '#F1F5F9', dark: '#334155' }, 'surface');
  
  const SNAP_TOP = insets.top + 100;
  const SNAP_MIDDLE = SCREEN_HEIGHT * 0.5;
  const SNAP_BOTTOM = SCREEN_HEIGHT - 130;
  const sheetY = useRef(new Animated.Value(SNAP_MIDDLE)).current;
  const [pelangganList, setPelangganList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAtTop, setIsAtTop] = useState(true);
  const [pemasokProfile, setPemasokProfile] = useState(null);
  const markerRefs = useRef({});

  useEffect(() => {
    if (token) {
      loadData();
      // Tidak perlu auto refresh untuk lokasi toko karena tidak berubah-ubah
    }
  }, [token]);

  const loadData = async () => {
    if (!token) return;
    
    try {
      setLoading(true);
      
      const userId = typeof user.id === 'string' ? parseInt(user.id) : user.id;
      if (isNaN(userId)) {
        console.error('Invalid user ID:', user.id);
        return;
      }
      const pemasokData = await apiService.getPenitipByUserId(token, userId);
      if (!pemasokData?.id_penitip) {
        console.error('Data pemasok tidak ditemukan');
        setLoading(false);
        return;
      }
      setPemasokProfile(pemasokData);
      
      const data = await apiService.getAllPelanggan(token);
      console.log('🔍 All pelanggan data:', data);
      console.log('🔍 Pemasok ID:', pemasokData.id_penitip);
      const filteredData = data.filter(pelanggan => {
        console.log('🔍 Checking pelanggan:', pelanggan.nama, 'id_penitip:', pelanggan.id_penitip);
        return pelanggan.id_penitip === pemasokData.id_penitip;
      });
      console.log('🔍 Filtered pelanggan:', filteredData);
      setPelangganList(filteredData);
    } catch (error) {
      console.error('Error loading map data:', error);
    } finally {
      setLoading(false);
    }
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
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} translucent backgroundColor="transparent" />
      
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
      >
        {pelangganList.map((item) => {
          const lat = item.toko_latitude || item.latitude;
          const lng = item.toko_longtitude || item.longitude;
          console.log('🗺️ Marker data for', item.nama_toko || item.nama, ':', { 
            lat, lng, 
            toko_latitude: item.toko_latitude, 
            toko_longtitude: item.toko_longtitude,
            latitude: item.latitude,
            longitude: item.longitude,
            hasCoordinates: !!(lat && lng),
            hasTokoCoordinates: !!(item.toko_latitude && item.toko_longtitude)
          });
          
          return lat && lng ? (
            <AnimatedMarker
              key={`pelanggan-${item.id_pelanggan}`}
              coordinate={{ latitude: parseFloat(lat), longitude: parseFloat(lng) }}
              title={item.nama_toko || item.nama}
              description={(item.alamat_toko || item.alamat || '').substring(0, 40) + '...'}
              anchor={{ x: 0.5, y: 0.5 }}
              calloutAnchor={{ x: 0.35, y: 0 }}
              onRef={(ref) => markerRefs.current[`pelanggan-${item.id_pelanggan}`] = ref}
            >
              <View style={{ backgroundColor: '#2196F3', padding: 8, borderRadius: 20, borderWidth: 2, borderColor: 'white' }}>
                <Ionicons name="storefront" size={20} color="white" />
              </View>
            </AnimatedMarker>
          ) : null;
        })}
      </MapView>

      <View style={[styles.headerOverlay, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={[styles.backBtn, { backgroundColor: surfaceColor }]} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={primaryColor} />
        </TouchableOpacity>
        
        <View style={[styles.glassStats, { backgroundColor: isDark ? 'rgba(30, 41, 59, 0.95)' : 'rgba(255,255,255,0.95)' }]}>
          <View style={styles.statBox}>
            <Text style={[styles.statNum, { color: textColor }]}>{pelangganList.length}</Text>
            <Text style={[styles.statLabel, { color: textSubduedColor }]}>Toko Partner</Text>
          </View>
        </View>
        
        <TouchableOpacity 
          style={[styles.refreshBtn, { backgroundColor: surfaceColor }]} 
          onPress={loadData}
          disabled={loading}
        >
          <Ionicons name={loading ? "hourglass" : "refresh"} size={20} color={primaryColor} />
        </TouchableOpacity>
      </View>

      <Animated.View style={[styles.sheet, { 
          backgroundColor: surfaceColor,
          top: sheetY,
          height: SCREEN_HEIGHT 
        }]}>
        <View {...panResponder.panHandlers} style={styles.handleArea}>
          <View style={[styles.handleBar, { backgroundColor: borderColor }]} />
        </View>

        <View style={styles.sheetContent}>
          <View style={[styles.tabContainer, { backgroundColor: tabContainerBg }]}>
            <View style={[styles.tab, { backgroundColor: successColor }]}>
              <Text style={[styles.tabTxt, styles.activeTxt]}>Toko Partner</Text>
            </View>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={primaryColor} style={{ marginTop: 20 }} />
          ) : (
            <FlatList
              data={pelangganList}
              keyExtractor={(item) => item.id_pelanggan.toString()}
              onScroll={(e) => setIsAtTop(e.nativeEvent.contentOffset.y <= 0)}
              renderItem={({ item }) => {
                const lat = item.toko_latitude || item.latitude;
                const lng = item.toko_longtitude || item.longitude;
                const namaLokasi = item.nama_toko || item.nama;
                const alamatLokasi = item.alamat_toko || item.alamat || 'Alamat tidak tersedia';
                console.log('📍 Card data:', { nama: namaLokasi, alamat: alamatLokasi, lat, lng });
                
                return (
                  <TouchableOpacity 
                    style={[styles.card, { backgroundColor: cardBg, borderColor }]} 
                    onPress={() => zoomToLocation(lat, lng, `pelanggan-${item.id_pelanggan}`)}
                  >
                    <View style={[styles.roleIndicator, { backgroundColor: successColor }]} />
                    <View style={{ flex: 1, alignItems: 'flex-start' }}>
                      <Text style={[styles.cardTitle, { color: textColor }]}>{namaLokasi}</Text>
                      <Text style={[styles.cardSub, { color: textSubduedColor }]} numberOfLines={1}>{alamatLokasi}</Text>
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
    position: 'absolute', top: 0, left: 20, right: 20,
    flexDirection: 'row', alignItems: 'center', zIndex: 10
  },
  backBtn: {
    width: 48, height: 48, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  refreshBtn: {
    width: 48, height: 48, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
    marginLeft: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  glassStats: {
    flex: 1, marginLeft: 12, height: 48, borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center', paddingHorizontal: 15,
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  statBox: { alignItems: 'center' },
  statNum: { fontSize: 16, fontWeight: '800' },
  statLabel: { fontSize: 8, fontWeight: '700', textTransform: 'uppercase' },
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
  tabTxt: { fontSize: 13, fontWeight: '700', color: '#64748B' },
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
