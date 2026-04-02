import { useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import { apiService } from '../services/api';

interface UseLocationTrackingProps {
  token: string | null;
  userId: number | null;
  userType: 'pemasok' | 'pelanggan';
  enabled: boolean;
}

export const useLocationTracking = ({ token, userId, userType, enabled }: UseLocationTrackingProps) => {
  const locationSubscription = useRef<Location.LocationSubscription | null>(null);
  const profileIdRef = useRef<number | null>(null);
  const isCleaningUp = useRef(false);

  useEffect(() => {
    if (!enabled || !token || !userId) {
      // Cleanup if tracking was previously enabled
      if (locationSubscription.current && !isCleaningUp.current) {
        isCleaningUp.current = true;
        try {
          locationSubscription.current.remove();
        } catch (error) {
          console.log('Location cleanup error (ignored):', error);
        } finally {
          locationSubscription.current = null;
          isCleaningUp.current = false;
        }
      }
      return;
    }

    const startTracking = async () => {
      try {
        // Get profile ID first
        if (!profileIdRef.current) {
          try {
            if (userType === 'pemasok') {
              const pemasok = await apiService.getPenitipByUserId(token, userId);
              profileIdRef.current = pemasok.id_penitip;
            } else {
              const pelanggan = await apiService.getPelangganByUserId(token, userId);
              profileIdRef.current = pelanggan.id_pelanggan;
            }
          } catch (error) {
            console.log(`❌ Failed to get ${userType} profile ID:`, error);
            return;
          }
        }

        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          console.log('❌ Location permission denied');
          return;
        }

        locationSubscription.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 5000,
            distanceInterval: 5,
          },
          async (location) => {
            const { latitude, longitude } = location.coords;
            console.log(`📍 ${userType} location updated:`, latitude, longitude);

            try {
              if (userType === 'pemasok') {
                await apiService.updateLokasiPemasok(token, profileIdRef.current!, latitude, longitude);
              } else {
                await apiService.updateLokasiPelanggan(token, profileIdRef.current!, latitude, longitude);
              }
            } catch (error) {
              console.error('❌ Failed to update location:', error);
            }
          }
        );
      } catch (error) {
        console.error('❌ Error starting location tracking:', error);
      }
    };

    startTracking();

    return () => {
      if (locationSubscription.current && !isCleaningUp.current) {
        isCleaningUp.current = true;
        try {
          locationSubscription.current.remove();
        } catch (error) {
          console.log('Location cleanup error (ignored):', error);
        } finally {
          locationSubscription.current = null;
          isCleaningUp.current = false;
        }
      }
    };
  }, [enabled, token, userId, userType]);
};
