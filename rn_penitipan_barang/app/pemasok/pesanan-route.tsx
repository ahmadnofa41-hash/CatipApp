import React, { useRef, useEffect, useState } from "react";
import { View, StyleSheet, TouchableOpacity, Platform } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "../../components/Text";
import { apiService } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import OSRMRouteMap from "../../components/OSRMRouteMap";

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

  const [currentPemasokLocation, setCurrentPemasokLocation] = useState({
    latitude: parseFloat(pemasokLat as string),
    longitude: parseFloat(pemasokLng as string),
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const getDistance = (pos1: {latitude: number, longitude: number}, pos2: {latitude: number, longitude: number}) => {
    const R = 6371;
    const dLat = (pos2.latitude - pos1.latitude) * Math.PI / 180;
    const dLon = (pos2.longitude - pos1.longitude) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(pos1.latitude * Math.PI / 180) * Math.cos(pos2.latitude * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  useEffect(() => {
    if (!pemasokId || !token) return;

    const updateLocation = async () => {
      try {
        const pemasokData = await apiService.getPemasokById(token, Number(pemasokId));
        if (pemasokData?.latitude && pemasokData?.longitude) {
          const newLocation = {
            latitude: parseFloat(pemasokData.latitude),
            longitude: parseFloat(pemasokData.longitude),
          };
          
          const distance = getDistance(currentPemasokLocation, newLocation);
          if (distance > 0.01) {
            setCurrentPemasokLocation(newLocation);
          }
        }
      } catch (error) {
        console.error('Error updating pemasok location:', error);
      }
    };

    updateLocation();
    intervalRef.current = setInterval(updateLocation, 2000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [pemasokId, token]);

  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color="#1E293B" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>{namaToko || 'Toko'}</Text>
            <Text style={styles.headerSubtitle}>{alamatToko || 'Alamat tidak tersedia'}</Text>
          </View>
        </View>
        <View style={styles.webPlaceholder}>
          <Ionicons name="map" size={64} color="#4CAF50" />
          <Text style={styles.webText}>🗺️ Fitur Map</Text>
          <Text style={styles.webSubtext}>Hanya tersedia di aplikasi mobile</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Tujuan:</Text>
            <Text style={styles.infoValue}>{namaToko}</Text>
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
  container: { flex: 1, backgroundColor: '#ffffff' },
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
    color: '#66BB6A',
    marginTop: 8,
  },
  infoCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginTop: 24,
    minWidth: 300,
    ...Platform.select({
      web: {
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      },
    }),
  },
  infoLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#1E293B',
    fontWeight: '700',
  },
  header: {
    position: 'absolute',
    top: 40,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    padding: 12,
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
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
  headerSubtitle: { fontSize: 12, color: '#64748B', marginTop: 2 },
});
