import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const MapView = ({ children, style, ...props }: any) => {
  return (
    <View style={[styles.mapPlaceholder, style]}>
      <Text style={styles.text}>🗺️ Map View</Text>
      <Text style={styles.subtext}>Maps only available on mobile</Text>
    </View>
  );
};

export const Marker = ({ children, ...props }: any) => {
  return null;
};

export const Polyline = ({ ...props }: any) => {
  return null;
};

const styles = StyleSheet.create({
  mapPlaceholder: {
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#4CAF50',
    borderStyle: 'dashed',
  },
  text: {
    fontSize: 24,
    color: '#2E7D32',
    fontWeight: '600',
    marginBottom: 8,
  },
  subtext: {
    fontSize: 14,
    color: '#66BB6A',
  },
});
