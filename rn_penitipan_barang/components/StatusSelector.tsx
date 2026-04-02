import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from './Text';
import { useTheme } from '../contexts/ThemeContext';
import { getStatusColors } from '../constants/theme';

export type StatusType = 'active' | 'inactive';

interface StatusButtonProps {
  status: StatusType;
  isSelected: boolean;
  onPress: () => void;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
  disabled?: boolean;
}

export function StatusButton({
  status,
  isSelected,
  onPress,
  label,
  icon,
  style,
  disabled = false,
}: StatusButtonProps) {
  const { isDark } = useTheme();
  const statusColors = getStatusColors(isDark);
  
  const colors = isSelected 
    ? (status === 'active' ? statusColors.active : statusColors.inactive)
    : statusColors.default;

  return (
    <TouchableOpacity
      style={[
        styles.statusButton,
        {
          backgroundColor: colors.background,
          borderColor: colors.border,
        },
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Ionicons
        name={icon}
        size={20}
        color={colors.icon}
      />
      <Text
        style={[
          styles.statusText,
          { color: colors.text },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

interface StatusSelectorProps {
  value: 'aktif' | 'nonaktif';
  onValueChange: (value: 'aktif' | 'nonaktif') => void;
  disabled?: boolean;
  style?: ViewStyle;
}

export function StatusSelector({
  value,
  onValueChange,
  disabled = false,
  style,
}: StatusSelectorProps) {
  return (
    <View style={[styles.statusContainer, style]}>
      <StatusButton
        status="active"
        isSelected={value === 'aktif'}
        onPress={() => onValueChange('aktif')}
        label="Aktif"
        icon="checkmark-circle"
        disabled={disabled}
        style={styles.statusOption}
      />
      <StatusButton
        status="inactive"
        isSelected={value === 'nonaktif'}
        onPress={() => onValueChange('nonaktif')}
        label="Nonaktif"
        icon="close-circle"
        disabled={disabled}
        style={styles.statusOption}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  statusContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  statusOption: {
    flex: 1,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
});