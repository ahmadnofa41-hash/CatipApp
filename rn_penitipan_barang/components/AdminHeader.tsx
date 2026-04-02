import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getResponsiveFontSize, SCREEN_SIZES } from '../utils/responsive';
import { useThemeColor } from '../hooks/use-theme-color';

interface AdminHeaderProps {
  title: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightIcon?: any;
  onRightPress?: () => void;
  rightRoute?: any;
  backgroundColor?: string;
  borderBottom?: boolean;
}

export default function AdminHeader({
  title,
  showBackButton = true,
  onBackPress,
  rightIcon,
  onRightPress,
  rightRoute,
  backgroundColor,
  borderBottom = true
}: AdminHeaderProps) {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const resolvedBackgroundColor = useThemeColor({ light: backgroundColor, dark: backgroundColor }, 'surface');
  const textColor = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  const handleRightPress = () => {
    if (onRightPress) {
      onRightPress();
    } else if (rightRoute) {
      router.push(rightRoute);
    }
  };

  return (
    <View style={[
      styles.headerContainer,
      {
        backgroundColor: resolvedBackgroundColor,
        paddingTop: insets.top,
        borderBottomWidth: borderBottom ? 1 : 0,
        borderBottomColor: borderBottom ? borderColor : 'transparent',
      }
    ]}>
      {/* View internal untuk menjaga tinggi konten tetap konsisten di semua device */}
      <View style={styles.headerContent}>
        <View style={styles.sideSection}>
          {showBackButton ? (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={handleBackPress}
              hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            >
              <Ionicons name="chevron-back-outline" size={28} color={iconColor} />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.centerSection}>
          <Text style={[styles.headerTitle, { color: textColor }]} numberOfLines={1}>
            {title}
          </Text>
        </View>

        <View style={styles.sideSection}>
          {rightIcon ? (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={handleRightPress}
              hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            >
              <Ionicons name={rightIcon} size={28} color={iconColor} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    width: '100%',
  },
  headerContent: {
    // Tinggi standar header (biasanya 56 di Android, 44 di iOS)
    // Kita ambil jalan tengah yang aman untuk semua device
    height: Platform.OS === 'ios' ? 50 : 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8, // Padding tipis agar icon tidak terlalu mepet pinggir
  },
  sideSection: {
    width: 50,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: getResponsiveFontSize(18),
    fontWeight: '700', // Sedikit lebih tebal agar lebih tegas
    textAlign: 'center',
  },
  iconButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});