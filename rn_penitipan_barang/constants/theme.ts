/**
 * Theme configuration with sans-serif font family and typography system
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
    border: '#E5E7EB',
    card: '#F9FAFB',
    danger: '#EF4444',
    success: '#10B981',
    warning: '#F59E0B',
    surface: '#FFFFFF',
    surfaceSubdued: '#F1F5F9',
    // Enhanced semantic colors for better dark mode support
    textSubdued: '#64748B',
    textMuted: '#94A3B8',
    primary: '#2196F3',
    primaryLight: '#EFF6FF',
    successLight: '#ECFDF5',
    dangerLight: '#FFF5F5',
    warningLight: '#FFFBEB',
    overlay: 'rgba(0, 0, 0, 0.5)',
    shadow: '#000000',
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
    border: '#27272A',
    card: '#27272A',
    danger: '#F87171',
    success: '#34D399',
    warning: '#FBBF24',
    surface: '#1E1E1E',
    surfaceSubdued: '#2D3748',
    // Enhanced semantic colors for dark mode
    textSubdued: '#94A3B8',
    textMuted: '#64748B',
    primary: '#3B82F6',
    primaryLight: '#1E293B',
    successLight: '#064E3B',
    dangerLight: '#451A1A',
    warningLight: '#451A03',
    overlay: 'rgba(0, 0, 0, 0.7)',
    shadow: '#000000',
  },
};

// Component-specific color utilities
export const getStatusColors = (isDark: boolean) => ({
  active: {
    background: isDark ? '#064E3B' : '#ECFDF5',
    border: isDark ? '#34D399' : '#10B981',
    text: isDark ? '#34D399' : '#10B981',
    icon: isDark ? '#34D399' : '#10B981',
  },
  inactive: {
    background: isDark ? '#451A1A' : '#FFF5F5',
    border: isDark ? '#F87171' : '#EF4444',
    text: isDark ? '#F87171' : '#EF4444',
    icon: isDark ? '#F87171' : '#EF4444',
  },
  default: {
    background: isDark ? '#2D3748' : '#F1F5F9',
    border: isDark ? '#27272A' : '#E5E7EB',
    text: isDark ? '#94A3B8' : '#64748B',
    icon: isDark ? '#94A3B8' : '#64748B',
  },
});

export const getButtonColors = (isDark: boolean) => ({
  primary: {
    background: isDark ? '#3B82F6' : '#2196F3',
    text: '#FFFFFF',
    border: isDark ? '#3B82F6' : '#2196F3',
  },
  secondary: {
    background: isDark ? '#374151' : '#F3F4F6',
    text: isDark ? '#E5E7EB' : '#374151',
    border: isDark ? '#4B5563' : '#D1D5DB',
  },
  danger: {
    background: isDark ? '#DC2626' : '#EF4444',
    text: '#FFFFFF',
    border: isDark ? '#DC2626' : '#EF4444',
  },
  success: {
    background: isDark ? '#059669' : '#10B981',
    text: '#FFFFFF',
    border: isDark ? '#059669' : '#10B981',
  },
});

// Sans-serif Font Family
export const FontFamily = {
  regular: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    web: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    default: 'sans-serif',
  }),
  medium: Platform.select({
    ios: 'System',
    android: 'sans-serif-medium',
    web: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    default: 'sans-serif-medium',
  }),
  semiBold: Platform.select({
    ios: 'System',
    android: 'sans-serif-medium',
    web: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    default: 'sans-serif-medium',
  }),
  bold: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    web: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    default: 'sans-serif',
  }),
};

// Typography System
export const Typography = {
  // Headers
  h1: {
    fontFamily: FontFamily.bold,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700',
  },
  h2: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '700',
  },
  h3: {
    fontFamily: FontFamily.semiBold,
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600',
  },
  h4: {
    fontFamily: FontFamily.semiBold,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
  },
  h5: {
    fontFamily: FontFamily.medium,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '500',
  },
  h6: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
  },

  // Body Text
  body1: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
  },
  body2: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },

  // Labels & Captions
  label: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  caption: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },

  // Buttons
  button: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: FontFamily.regular,
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: FontFamily.regular,
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: FontFamily.regular,
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
