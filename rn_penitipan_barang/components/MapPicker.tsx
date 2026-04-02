import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, Platform, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './Text';
import { MapView, Marker } from './MapViewWrapper';
import * as Location from 'expo-location';
import { useThemeColor } from '../hooks/use-theme-color';

interface MapPickerProps {
  initialAddress?: string;
  initialLatitude?: number;
  initialLongitude?: number;
  onLocationSelect: (data: { address: string; latitude: number; longitude: number }) => void;
  onClose: () => void;
  visible?: boolean;
}

export default function MapPicker({
  initialAddress = '',
  initialLatitude,
  initialLongitude,
  onLocationSelect,
  onClose,
  visible = true,
}: MapPickerProps) {
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);
  const [region, setRegion] = useState({
    latitude: initialLatitude || -6.917,
    longitude: initialLongitude || 107.617,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });
  const [markerCoord, setMarkerCoord] = useState(
    initialLatitude && initialLongitude
      ? { latitude: initialLatitude, longitude: initialLongitude }
      : null
  );
  const [address, setAddress] = useState(initialAddress);
  const [loading, setLoading] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === 'granted') {
      getCurrentLocation();
    }
  };

  const getCurrentLocation = async () => {
    try {
      setLoading(true);
      const location = await Location.getCurrentPositionAsync({});
      const newRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
      setRegion(newRegion);
      if (!markerCoord) {
        setMarkerCoord({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        reverseGeocode(location.coords.latitude, location.coords.longitude);
      }
      mapRef.current?.animateToRegion(newRegion, 1000);
    } catch (error) {
      console.error('Error getting location:', error);
    } finally {
      setLoading(false);
    }
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const result = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
      if (result[0]) {
        const addr = `${result[0].street || ''}, ${result[0].district || ''}, ${result[0].city || ''}, ${result[0].region || ''}`.replace(/^, |, $/g, '');
        setAddress(addr);
      }
    } catch (error) {
      console.error('Reverse geocode error:', error);
    }
  };

  const handleMapPress = (e) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setMarkerCoord({ latitude, longitude });
    reverseGeocode(latitude, longitude);
  };

  const handleConfirm = () => {
    if (markerCoord && address) {
      onLocationSelect({
        address,
        latitude: markerCoord.latitude,
        longitude: markerCoord.longitude,
      });
      onClose();
    }
  };

  const searchAddress = async () => {
    if (!address.trim()) return;
    try {
      setLoading(true);
      const result = await Location.geocodeAsync(address);
      if (result[0]) {
        const newRegion = {
          latitude: result[0].latitude,
          longitude: result[0].longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };
        setRegion(newRegion);
        setMarkerCoord({ latitude: result[0].latitude, longitude: result[0].longitude });
        mapRef.current?.animateToRegion(newRegion, 1000);
      }
    } catch (error) {
      console.error('Geocode error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
    >
      <View style={[styles.container, { backgroundColor }]}>
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={region}
          onPress={handleMapPress}
          showsUserLocation
          showsMyLocationButton={false}
          rotateEnabled={false}
        >
          {markerCoord && (
            <Marker coordinate={markerCoord}>
              <View style={styles.markerPin}>
                <Ionicons name="location" size={40} color="#EF4444" />
              </View>
            </Marker>
          )}
        </MapView>

        <View style={[styles.headerOverlay, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity style={[styles.backBtn, { backgroundColor: surfaceColor }]} onPress={onClose}>
            <Ionicons name="chevron-back" size={24} color={primaryColor} />
          </TouchableOpacity>
          
          <View style={[styles.searchBar, { backgroundColor: surfaceColor }]}>
            <TextInput
              style={[styles.searchInput, { color: textColor }]}
              value={address}
              onChangeText={setAddress}
              placeholder="Cari alamat..."
              placeholderTextColor={textSubduedColor}
              onSubmitEditing={searchAddress}
            />
            <TouchableOpacity onPress={searchAddress} style={styles.searchBtn}>
              <Ionicons name="search" size={20} color={primaryColor} />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={[styles.myLocationBtn, { backgroundColor: surfaceColor }]} onPress={getCurrentLocation}>
          {loading ? (
            <ActivityIndicator size="small" color={primaryColor} />
          ) : (
            <Ionicons name="locate" size={24} color={primaryColor} />
          )}
        </TouchableOpacity>

        <View style={[styles.footer, { backgroundColor: surfaceColor }]}>
          <View style={[styles.addressBox, { backgroundColor }]}>
            <Ionicons name="location-outline" size={20} color={textSubduedColor} />
            <Text style={[styles.addressText, { color: textColor }]} numberOfLines={2}>
              {address || 'Pilih lokasi di peta'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.confirmBtn, { backgroundColor: primaryColor }, !markerCoord && [styles.confirmBtnDisabled, { backgroundColor: textSubduedColor }]]}
            onPress={handleConfirm}
            disabled={!markerCoord}
          >
            <Text style={styles.confirmText}>Konfirmasi</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  headerOverlay: {
    position: 'absolute', top: 0, left: 20, right: 20,
    flexDirection: 'row', alignItems: 'center', zIndex: 10
  },
  backBtn: {
    width: 48, height: 48, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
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
    flexDirection: 'row',
    alignItems: 'center', paddingHorizontal: 15,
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
  searchInput: { flex: 1, fontSize: 9, fontWeight: '600', textTransform: 'uppercase' },
  searchBtn: { padding: 8 },
  markerPin: { alignItems: 'center' },
  myLocationBtn: {
    position: 'absolute',
    right: 16,
    bottom: 180,
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4 },
      android: { elevation: 4 },
    }),
  },
  footer: {
    padding: 16,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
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
  addressBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  addressText: { flex: 1, fontSize: 13 },
  confirmBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmBtnDisabled: {},
  confirmText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
