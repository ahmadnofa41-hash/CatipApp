import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { SCREEN_SIZES, getResponsivePadding, getResponsiveFontSize, getSafeAreaInsets } from '../utils/responsive';

const ResponsiveExample = () => {
  const padding = getResponsivePadding();
  const safeArea = getSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: safeArea.top }]}>
      <Text style={[styles.title, { fontSize: getResponsiveFontSize(18) }]}>
        Responsive Design Example
      </Text>
      <Text style={styles.info}>
        Screen: {SCREEN_SIZES.SMALL ? 'Small' : SCREEN_SIZES.LARGE ? 'Large' : 'Medium'}
      </Text>
      <Text style={styles.info}>
        Platform: {Platform.OS}
      </Text>
      <Text style={styles.info}>
        Safe Area Bottom: {safeArea.bottom}px
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: getResponsivePadding().horizontal,
    paddingVertical: getResponsivePadding().vertical,
    backgroundColor: '#fff',
  },
  title: {
    fontWeight: 'bold',
    marginBottom: SCREEN_SIZES.SMALL ? 10 : 15,
    color: '#333',
  },
  info: {
    fontSize: getResponsiveFontSize(14),
    marginBottom: 8,
    color: '#666',
  },
});

export default ResponsiveExample;