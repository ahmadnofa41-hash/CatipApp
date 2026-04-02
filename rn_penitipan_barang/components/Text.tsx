import React from 'react';
import { Text as RNText, TextProps as RNTextProps } from 'react-native';
import { Typography, Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type TypographyVariant = keyof typeof Typography;

interface TextProps extends RNTextProps {
  variant?: TypographyVariant;
  color?: string;
}

export function Text({ variant = 'body1', color, style, ...props }: TextProps) {
  const colorScheme = useColorScheme();
  const textColor = color || Colors[colorScheme ?? 'light'].text;
  
  return (
    <RNText
      style={[
        Typography[variant],
        { color: textColor },
        style,
      ]}
      {...props}
    />
  );
}