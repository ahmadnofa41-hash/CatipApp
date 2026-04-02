import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './Text';
import { MapView, Marker, Polyline } from './MapViewWrapper';
import AnimatedMarker from './AnimatedMarker';

interface OSRMRouteMapProps {
  origin: { latitude: number; longitude: number; title: string };
  destination: { latitude: number; longitude: number; title: string };
  namaToko?: string;
  alamatToko?: string;
  onBack?: () => void;
}

export default function OSRMRouteMap({ origin, destination, namaToko, alamatToko, onBack }: OSRMRouteMapProps) {
  const insets = useSafeAreaInsets();
  const [routeCoords, setRouteCoords] = useState([]);
  const [distance, setDistance] = useState('');
  const [duration, setDuration] = useState('');
  const [error, setError] = useState('');
  const lastOriginRef = useRef(origin);

  useEffect(() => {
    const hasSignificantChange = 
      Math.abs(origin.latitude - lastOriginRef.current.latitude) > 0.0001 ||
      Math.abs(origin.longitude - lastOriginRef.current.longitude) > 0.0001;

    if (hasSignificantChange || routeCoords.length === 0) {
      fetchRoute();
      lastOriginRef.current = origin;
    }
  }, [origin, destination]);

  const fetchRoute = async () => {
    try {
      setError('');
      const url = `https://router.project-osrm.org/route/v1/driving/${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}?overview=full&geometries=geojson`;
      
      const response = await fetch(url);
      const data = await response.json();

      if (data.code === 'Ok' && data.routes.length > 0) {
        const route = data.routes[0];
        const coords = route.geometry.coordinates.map(([lng, lat]) => ({
          latitude: lat,
          longitude: lng,
        }));

        setRouteCoords(coords);
        setDistance((route.distance / 1000).toFixed(2) + ' km');
        setDuration(Math.round(route.duration / 60) + ' menit');
      } else {
        setError('Rute tidak ditemukan');
      }
    } catch (err) {
      console.error('❌ Error fetching route:', err);
      setError('Gagal memuat rute');
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: (origin.latitude + destination.latitude) / 2,
          longitude: (origin.longitude + destination.longitude) / 2,
          latitudeDelta: Math.abs(origin.latitude - destination.latitude) * 1.5,
          longitudeDelta: Math.abs(origin.longitude - destination.longitude) * 1.5,
        }}
      >
        {/* Marker Pemasok */}
        <AnimatedMarker 
          coordinate={origin} 
          title={origin.title}
          onRef={(ref) => ref}
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <View style={styles.markerPemasok}>
            <Ionicons name="person" size={20} color="#fff" />
          </View>
        </AnimatedMarker>

        {/* Marker Toko */}
        <Marker coordinate={destination} title={destination.title}>
          <View style={styles.markerToko}>
            <Ionicons name="storefront" size={20} color="#fff" />
          </View>
        </Marker>

        {/* Rute */}
        {routeCoords.length > 0 && (
          <Polyline
            coordinates={routeCoords}
            strokeWidth={5}
            strokeColor="#2196F3"
            lineCap="round"
            lineJoin="round"
          />
        )}
      </MapView>

      {/* Header */}
      {onBack && (
        <View style={[styles.headerOverlay, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Ionicons name="chevron-back" size={24} color="#2196F3" />
          </TouchableOpacity>
          
          <View style={styles.searchBar}>
            <View style={styles.headerInfo}>
              <Text style={styles.headerTitle} numberOfLines={1}>{namaToko || destination.title}</Text>
              <Text style={styles.headerSubtitle} numberOfLines={1}>{alamatToko || 'Alamat tidak tersedia'}</Text>
            </View>
          </View>
        </View>
      )}

      {/* Error */}
      {error && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle" size={24} color="#EF4444" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchRoute}>
            <Text style={styles.retryText}>Coba Lagi</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Info Box */}
      {!error && distance && (
        <View style={styles.infoBox}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="navigate" size={20} color="#2196F3" />
              <Text style={styles.infoLabel}>Jarak</Text>
              <Text style={styles.infoValue}>{distance}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoItem}>
              <Ionicons name="time" size={20} color="#2196F3" />
              <Text style={styles.infoLabel}>Estimasi</Text>
              <Text style={styles.infoValue}>{duration}</Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  map: { flex: 1 },
  headerOverlay: {
    position: 'absolute', top: 0, left: 20, right: 20,
    flexDirection: 'row', alignItems: 'center', zIndex: 10
  },
  backBtn: {
    width: 48, height: 48, borderRadius: 12,
    backgroundColor: 'white', justifyContent: 'center', alignItems: 'center',
    marginRight: 12,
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
  searchBar: {
    flex: 1, height: 48, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.95)', flexDirection: 'row',
    alignItems: 'center', paddingHorizontal: 12,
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
  headerInfo: { flex: 1, paddingRight: 8 },
  headerTitle: { fontSize: 13, fontWeight: '700', color: '#1E293B' },
  headerSubtitle: { fontSize: 11, color: '#64748B', marginTop: 1 },
  markerPemasok: {
    backgroundColor: '#2196F3',
    padding: 10,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: '#fff',
  },
  markerToko: {
    backgroundColor: '#2196F3',
    padding: 10,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: '#fff',
  },

  errorBox: {
    position: 'absolute',
    top: '50%',
    left: 20,
    right: 20,
    marginTop: -60,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  errorText: {
    marginTop: 8,
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#2196F3',
    borderRadius: 8,
  },
  retryText: {
    color: 'white',
    fontWeight: '600',
  },
  infoBox: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  infoRow: {
    flexDirection: 'row',
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginTop: 2,
  },
  divider: {
    width: 1,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 16,
  },
});
