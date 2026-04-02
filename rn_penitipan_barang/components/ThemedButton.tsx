import React from 'react';
import { TouchableOpacity, ActivityIndicator, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from './Text';
import { useTheme } from '../contexts/ThemeContext';
import { getButtonColors } from '../constants/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success';
export type ButtonSize = 'small' | 'medium' | 'large';

interface ThemedButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

export function ThemedButton({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  style,
  textStyle,
  fullWidth = false,
}: ThemedButtonProps) {
  const { isDark } = useTheme();
  const buttonColors = getButtonColors(isDark);
  const colors = buttonColors[variant];

  const sizeStyles = {
    small: {
      paddingVertical: 8,
      paddingHorizontal: 12,
      fontSize: 14,
      iconSize: 16,
    },
    medium: {
      paddingVertical: 12,
      paddingHorizontal: 16,
      fontSize: 16,
      iconSize: 18,
    },
    large: {
      paddingVertical: 16,
      paddingHorizontal: 20,
      fontSize: 18,
      iconSize: 20,
    },
  };

  const currentSize = sizeStyles[size];
  const isDisabled = disabled || loading;

  const buttonStyle: ViewStyle = {
    backgroundColor: colors.background,
    borderColor: colors.border,
    paddingVertical: currentSize.paddingVertical,
    paddingHorizontal: currentSize.paddingHorizontal,
    opacity: isDisabled ? 0.6 : 1,
    width: fullWidth ? '100%' : undefined,
  };

  const textStyleFinal: TextStyle = {
    color: colors.text,
    fontSize: currentSize.fontSize,
    fontWeight: '600',
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        buttonStyle,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {loading ? (
        <>
          <ActivityIndicator size="small" color={colors.text} />
          <Text style={[styles.buttonText, textStyleFinal, { marginLeft: 8 }, textStyle]}>
            {title}
          </Text>
        </>
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <Ionicons
              name={icon}
              size={currentSize.iconSize}
              color={colors.text}
              style={styles.iconLeft}
            />
          )}
          <Text style={[styles.buttonText, textStyleFinal, textStyle]}>
            {title}
          </Text>
          {icon && iconPosition === 'right' && (
            <Ionicons
              name={icon}
              size={currentSize.iconSize}
              color={colors.text}
              style={styles.iconRight}
            />
          )}
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
  },
  buttonText: {
    textAlign: 'center',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});