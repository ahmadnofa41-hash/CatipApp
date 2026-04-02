import React from 'react';
import { View, ActivityIndicator, StyleSheet, useColorScheme } from 'react-native';
import { Text } from './Text';
import { useThemeColor } from '../hooks/use-theme-color';

interface LoadingContentProps {
  message?: string;
}

export default function LoadingContent({ message = 'Memuat data...' }: LoadingContentProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const textColor = useThemeColor({ light: '#666', dark: '#94A3B8' }, 'text');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={primaryColor} />
      <Text style={[styles.text, { color: textColor }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  text: {
    marginTop: 10,
    fontSize: 14,
  },
});