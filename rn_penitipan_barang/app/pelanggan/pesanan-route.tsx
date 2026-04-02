import React, { useRef, useEffect, useState } from "react";
import { View, StyleSheet, TouchableOpacity, Platform, ScrollView, useColorScheme } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "../../components/Text";
import { apiService } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import OSRMRouteMap from "../../components/OSRMRouteMap";
import { useThemeColor } from "../../hooks/use-theme-color";

export default function PengantaranRouteScreen() {
  const { token } = useAuth();
  const {
    pemasokLat,
    pemasokLng,
    tokoLat,
    tokoLng,
    namaToko,
    alamatToko,
    pemasokId
  } = useLocalSearchParams();

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSubduedColor = useThemeColor({ light: '#64748B', dark: '#94A3B8' }, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const surfaceSubduedColor = useThemeColor({ light: '#E8F5E9', dark: '#064E3B' }, 'surface');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const infoCardBg = useThemeColor({}, 'surface');

  const [currentPemasokLocation, setCurrentPemasokLocation] = useState({
    latitude: parseFloat(pemasokLat as string),
    longitude: parseFloat(pemasokLng as string),
  });

  // Realtime tracking - update setiap 3 detik
  useEffect(() => {
    if (!pemasokId || !token) return;

    const interval = setInterval(async () => {
      try {
        const pemasokData = await apiService.getPemasokById(token, Number(pemasokId));
        if (pemasokData?.latitude && pemasokData?.longitude) {
          setCurrentPemasokLocation({
            latitude: parseFloat(pemasokData.latitude),
            longitude: parseFloat(pemasokData.longitude),
          });
        }
      } catch (error) {
        console.error('Error updating pemasok location:', error);
      }
    }, 3000); // Update setiap 3 detik

    return () => clearInterval(interval);
  }, [pemasokId, token]);

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <View style={[styles.header, { backgroundColor: surfaceColor, borderColor }]}>
          <TouchableOpacity style={[styles.backBtn, { backgroundColor: surfaceColor, borderColor }]} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={textColor} />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={[styles.headerTitle, { color: textColor }]}>{namaToko || 'Toko'}</Text>
            <Text style={[styles.headerSubtitle, { color: textSubduedColor }]}>{alamatToko || 'Alamat tidak tersedia'}</Text>
          </View>
        </View>
        <View style={[styles.webPlaceholder, { backgroundColor: surfaceSubduedColor }]}>
          <Ionicons name="map" size={64} color="#4CAF50" />
          <Text style={[styles.webText, { color: isDark ? '#A7F3D0' : '#2E7D32' }]}>🗺️ Fitur Map</Text>
          <Text style={[styles.webSubtext, { color: isDark ? '#6EE7B7' : '#66BB6A' }]}>Hanya tersedia di aplikasi mobile</Text>
          <View style={[styles.infoCard, { backgroundColor: infoCardBg, borderColor }]}>
            <Text style={[styles.infoLabel, { color: textSubduedColor }]}>Tujuan:</Text>
            <Text style={[styles.infoValue, { color: textColor }]}>{namaToko}</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <OSRMRouteMap
      origin={{
        latitude: currentPemasokLocation.latitude,
        longitude: currentPemasokLocation.longitude,
        title: 'Lokasi Pemasok'
      }}
      destination={{
        latitude: parseFloat(tokoLat as string),
        longitude: parseFloat(tokoLng as string),
        title: namaToko as string
      }}
      namaToko={namaToko as string}
      alamatToko={alamatToko as string}
      onBack={() => router.back()}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  webPlaceholder: {
    flex: 1,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  webText: {
    fontSize: 24,
    color: '#2E7D32',
    fontWeight: '700',
    marginTop: 16,
  },
  webSubtext: {
    fontSize: 14,
    marginTop: 8,
  },
  infoCard: {
    padding: 20,
    borderRadius: 12,
    marginTop: 24,
    minWidth: 300,
    borderWidth: 1,
    ...Platform.select({
      web: {
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      },
    }),
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  header: {
    position: 'absolute',
    top: 40,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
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
      web: {
        boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
      },
    }),
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
  },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 14, fontWeight: '700' },
  headerSubtitle: { fontSize: 12, marginTop: 2 },
});
