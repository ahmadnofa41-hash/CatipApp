import React from 'react';
import { View, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from './Text';
import { useThemeColor } from '../hooks/use-theme-color';

interface EmptyStateProps {
  icon: string;
  title: string;
  subtitle?: string;
  showRetryButton?: boolean;
  onRetry?: () => void;
  hasError?: boolean;
}

export default function EmptyState({ 
  icon, 
  title, 
  subtitle, 
  showRetryButton = false, 
  onRetry,
  hasError = false 
}: EmptyStateProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const textColor = useThemeColor({ light: '#666', dark: '#94A3B8' }, 'text');
  const textSubduedColor = useThemeColor({ light: '#999', dark: '#64748B' }, 'text');
  const primaryColor = useThemeColor({ light: '#2196F3', dark: '#3B82F6' }, 'tint');
  const iconColor = hasError ? '#FF5722' : (isDark ? '#64748B' : '#ccc');
  const errorColor = '#FF5722';
  return (
    <View style={styles.container}>
      <Ionicons 
        name={icon as any} 
        size={64} 
        color={iconColor} 
      />
      <Text style={[styles.title, { color: hasError ? errorColor : textColor }]}>
        {title}
      </Text>
      {subtitle && (
        <Text style={[styles.subtitle, { color: textSubduedColor }]}>
          {subtitle}
        </Text>
      )}
      {showRetryButton && onRetry && (
        <TouchableOpacity 
          style={[styles.retryButton, { backgroundColor: primaryColor }]}
          onPress={onRetry}
        >
          <Text style={styles.retryButtonText}>Coba Lagi</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    paddingHorizontal: 20,
  },
  title: {
    marginTop: 10,
    fontSize: 16,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 5,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  retryButton: {
    marginTop: 15,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});